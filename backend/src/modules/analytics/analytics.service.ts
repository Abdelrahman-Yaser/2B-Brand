import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Order, OrderStatus } from '../orders/order.entity';
import { OrderItem } from '../orders/order.entity';
import { User } from '../users/user.entity';
import { Product } from '../products/product.entity';
import { Review } from '../reviews/review.entity';
import { WishlistItem } from '../wishlist/wishlist.entity';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(Order)       private orderRepo:    Repository<Order>,
    @InjectRepository(OrderItem)   private itemRepo:     Repository<OrderItem>,
    @InjectRepository(User)        private userRepo:     Repository<User>,
    @InjectRepository(Product)     private productRepo:  Repository<Product>,
    @InjectRepository(Review)      private reviewRepo:   Repository<Review>,
    @InjectRepository(WishlistItem)private wishRepo:     Repository<WishlistItem>,
  ) {}

  // ── Overview cards ────────────────────────────────────────────────────────
  async getOverview() {
    const now   = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1); // this month
    const prev  = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevEnd = new Date(now.getFullYear(), now.getMonth(), 0);

    const [
      totalRevenue, monthRevenue, prevRevenue,
      totalOrders,  monthOrders,
      totalUsers,   monthUsers,
      totalProducts,
      pendingOrders, avgOrderValue,
    ] = await Promise.all([
      // total revenue (delivered)
      this.orderRepo.createQueryBuilder('o')
        .select('COALESCE(SUM(o.total), 0)', 'val')
        .where('o.status = :s', { s: OrderStatus.DELIVERED })
        .getRawOne().then(r => +r.val),

      // this month revenue
      this.orderRepo.createQueryBuilder('o')
        .select('COALESCE(SUM(o.total), 0)', 'val')
        .where('o.status = :s', { s: OrderStatus.DELIVERED })
        .andWhere('o.createdAt >= :start', { start })
        .getRawOne().then(r => +r.val),

      // last month revenue
      this.orderRepo.createQueryBuilder('o')
        .select('COALESCE(SUM(o.total), 0)', 'val')
        .where('o.status = :s', { s: OrderStatus.DELIVERED })
        .andWhere('o.createdAt BETWEEN :prev AND :prevEnd', { prev, prevEnd })
        .getRawOne().then(r => +r.val),

      // total orders
      this.orderRepo.count(),

      // this month orders
      this.orderRepo.count({ where: { createdAt: Between(start, now) as any } }),

      // total users
      this.userRepo.count(),

      // new users this month
      this.userRepo.count({ where: { createdAt: Between(start, now) as any } }),

      // total products
      this.productRepo.count({ where: { isActive: true } }),

      // pending orders
      this.orderRepo.count({ where: { status: OrderStatus.PENDING } }),

      // avg order value
      this.orderRepo.createQueryBuilder('o')
        .select('COALESCE(AVG(o.total), 0)', 'val')
        .getRawOne().then(r => +r.val),
    ]);

    const revenueGrowth = prevRevenue > 0
      ? ((monthRevenue - prevRevenue) / prevRevenue) * 100
      : monthRevenue > 0 ? 100 : 0;

    return {
      totalRevenue:   Math.round(totalRevenue),
      monthRevenue:   Math.round(monthRevenue),
      revenueGrowth:  Math.round(revenueGrowth * 10) / 10,
      totalOrders,
      monthOrders,
      totalUsers,
      monthUsers,
      totalProducts,
      pendingOrders,
      avgOrderValue:  Math.round(avgOrderValue),
    };
  }

  // ── Revenue by day (last 30 days) ─────────────────────────────────────────
  async getRevenueChart(days = 30) {
    const from = new Date();
    from.setDate(from.getDate() - days);

    const rows = await this.orderRepo
      .createQueryBuilder('o')
      .select("DATE(o.createdAt)", 'date')
      .addSelect('COALESCE(SUM(o.total), 0)', 'revenue')
      .addSelect('COUNT(*)', 'orders')
      .where('o.createdAt >= :from', { from })
      .andWhere('o.status != :s', { s: OrderStatus.CANCELLED })
      .groupBy("DATE(o.createdAt)")
      .orderBy("DATE(o.createdAt)", 'ASC')
      .getRawMany();

    // Fill in missing days with 0
    const map: Record<string, { revenue: number; orders: number }> = {};
    rows.forEach(r => { map[r.date] = { revenue: +r.revenue, orders: +r.orders }; });

    const result = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      result.push({
        date:    key,
        dateAr:  d.toLocaleDateString('ar-EG', { month: 'short', day: 'numeric' }),
        revenue: map[key]?.revenue || 0,
        orders:  map[key]?.orders  || 0,
      });
    }
    return result;
  }

  // ── Top selling products ──────────────────────────────────────────────────
  async getTopProducts(limit = 10) {
    const rows = await this.itemRepo
      .createQueryBuilder('item')
      .select('item.productId', 'productId')
      .addSelect('item.productNameAr', 'nameAr')
      .addSelect('item.productNameEn', 'nameEn')
      .addSelect('item.productImage', 'image')
      .addSelect('SUM(item.quantity)', 'unitsSold')
      .addSelect('SUM(item.quantity * item.price)', 'revenue')
      .groupBy('item.productId, item.productNameAr, item.productNameEn, item.productImage')
      .orderBy('SUM(item.quantity)', 'DESC')
      .limit(limit)
      .getRawMany();

    return rows.map(r => ({
      productId: r.productId,
      nameAr:    r.nameAr,
      nameEn:    r.nameEn,
      image:     r.image,
      unitsSold: +r.unitsSold,
      revenue:   Math.round(+r.revenue),
    }));
  }

  // ── Revenue by category ───────────────────────────────────────────────────
  async getRevenueByCategory() {
    const rows = await this.itemRepo
      .createQueryBuilder('item')
      .innerJoin(Product, 'p', 'p.id = item.productId')
      .select('p.type', 'type')
      .addSelect('SUM(item.quantity * item.price)', 'revenue')
      .addSelect('SUM(item.quantity)', 'units')
      .groupBy('p.type')
      .orderBy('SUM(item.quantity * item.price)', 'DESC')
      .getRawMany();

    const typeLabels: Record<string, string> = {
      sneakers: 'كوتشي',
      tshirt:   'تيشرتات',
      pants:    'بناطيل',
    };

    return rows.map(r => ({
      type:    r.type,
      label:   typeLabels[r.type] || r.type,
      revenue: Math.round(+r.revenue),
      units:   +r.units,
    }));
  }

  // ── Revenue by gender ─────────────────────────────────────────────────────
  async getRevenueByGender() {
    const rows = await this.itemRepo
      .createQueryBuilder('item')
      .innerJoin(Product, 'p', 'p.id = item.productId')
      .select('p.gender', 'gender')
      .addSelect('SUM(item.quantity * item.price)', 'revenue')
      .addSelect('SUM(item.quantity)', 'units')
      .groupBy('p.gender')
      .getRawMany();

    const labels: Record<string, string> = { men: 'رجالي', women: 'حريمي', unisex: 'للجنسين' };
    return rows.map(r => ({ gender: r.gender, label: labels[r.gender] || r.gender, revenue: Math.round(+r.revenue), units: +r.units }));
  }

  // ── Orders by status ──────────────────────────────────────────────────────
  async getOrdersByStatus() {
    const rows = await this.orderRepo
      .createQueryBuilder('o')
      .select('o.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('o.status')
      .getRawMany();

    const labels: Record<string, string> = {
      pending: 'انتظار', confirmed: 'مؤكد', shipped: 'شحن',
      delivered: 'توصيل', cancelled: 'ملغي',
    };
    const colors: Record<string, string> = {
      pending: '#D4B87A', confirmed: '#60A5FA', shipped: '#FBBF24',
      delivered: '#34D399', cancelled: '#F87171',
    };
    return rows.map(r => ({
      status: r.status, label: labels[r.status] || r.status,
      count: +r.count, color: colors[r.status] || '#ccc',
    }));
  }

  // ── Recent orders ─────────────────────────────────────────────────────────
  async getRecentOrders(limit = 8) {
    return this.orderRepo
      .createQueryBuilder('o')
      .leftJoin('o.user', 'u')
      .select(['o.id','o.orderNumber','o.total','o.status','o.createdAt','u.name','u.email'])
      .orderBy('o.createdAt', 'DESC')
      .limit(limit)
      .getMany();
  }

  // ── Most wishlisted products ──────────────────────────────────────────────
  async getMostWishlisted(limit = 5) {
    const rows = await this.wishRepo
      .createQueryBuilder('w')
      .select('w.product_id', 'productId')
      .addSelect('COUNT(*)', 'count')
      .groupBy('w.product_id')
      .orderBy('COUNT(*)', 'DESC')
      .limit(limit)
      .getRawMany();

    // Enrich with product details
    const ids = rows.map(r => r.productId);
    if (!ids.length) return [];
    const products = await this.productRepo.findByIds(ids);
    const pMap = Object.fromEntries(products.map(p => [p.id, p]));

    return rows.map(r => ({
      productId: r.productId,
      count:     +r.count,
      product:   pMap[r.productId] || null,
    })).filter(r => r.product);
  }

  // ── Full dashboard (all in one call) ──────────────────────────────────────
  async getDashboard() {
    const [overview, revenueChart, topProducts, byCategory, byGender, byStatus, recentOrders, wishlisted] =
      await Promise.all([
        this.getOverview(),
        this.getRevenueChart(30),
        this.getTopProducts(8),
        this.getRevenueByCategory(),
        this.getRevenueByGender(),
        this.getOrdersByStatus(),
        this.getRecentOrders(6),
        this.getMostWishlisted(5),
      ]);

    return { overview, revenueChart, topProducts, byCategory, byGender, byStatus, recentOrders, wishlisted };
  }
}
