import { useEffect, useState } from 'react';
import {
  Plus,
  Edit2,
  Trash2,
  Phone,
  MessageCircle,
  MapPin,
  User,
  X,
  Package,
  ChevronDown,
  ChevronUp,
  Building2,
  ShoppingBag,
} from 'lucide-react';

import AdminGuard from '../../components/admin/AdminGuard';
import { suppliersApi } from '../../axios/api';
import toast from 'react-hot-toast';

interface SupplierProduct {
  id?: string;

  productName: string;
  color: string;

  quantity: number;
  purchasePrice: number;

  returnedQuantity: number;

  imageUrl?: string;
}

interface SupplierOrder {
  id: string;

  productName: string;
  orderDate: string;
  notes: string;

  items: SupplierProduct[];
}

interface Supplier {
  id: string;

  name: string;
  contactPersonName: string;

  phone: string;
  whatsappNumber: string;

  location: string;
  notes: string;

  orders: SupplierOrder[];

  totalOrders: number;
  totalSpent: number;
}

interface SupplierForm {
  name: string;
  contactPersonName: string;
  phone: string;
  whatsappNumber: string;
  location: string;
  notes: string;
}

interface OrderForm {
  productName: string;
  orderDate: string;
  notes: string;

  items: SupplierProduct[];
}

/* =========================================================
   EMPTY FORMS
========================================================= */

const emptySupplierForm: SupplierForm = {
  name: '',
  contactPersonName: '',
  phone: '',
  whatsappNumber: '',
  location: '',
  notes: '',
};

const emptyProduct: SupplierProduct = {
  productName: '',
  color: '',
  quantity: 1,
  purchasePrice: 0,
  returnedQuantity: 0,
  imageUrl: '',
};

const emptyOrderForm: OrderForm = {
  productName: '',
  orderDate: '',
  notes: '',
  items: [{ ...emptyProduct }],
};

/* =========================================================
   HELPERS
========================================================= */

const money = (value: number) =>
  Number(value || 0).toLocaleString('en-US');

const getItemTotal = (item: SupplierProduct) => {
  return Number(item.quantity || 0) *
    Number(item.purchasePrice || 0);
};

const getReturnedValue = (item: SupplierProduct) => {
  return Number(item.returnedQuantity || 0) *
    Number(item.purchasePrice || 0);
};

const getNetQuantity = (item: SupplierProduct) => {
  return Math.max(
    Number(item.quantity || 0) -
      Number(item.returnedQuantity || 0),
    0
  );
};

const getNetTotal = (item: SupplierProduct) => {
  return getNetQuantity(item) *
    Number(item.purchasePrice || 0);
};

/* =========================================================
   ITEMS
========================================================= */

function ProductItemCard({
  item,
  index,
  onUpdate,
  onRemove,
  canRemove,
}: {
  item: SupplierProduct;
  index: number;

  onUpdate: (
    index: number,
    field: keyof SupplierProduct,
    value: any
  ) => void;

  onRemove: (index: number) => void;

  canRemove: boolean;
}) {
  return (
    <div className="">

      <div className="flex items-center justify-between mb-4">
        <p className="text-xs tracking-widest uppercase text-dark-700">
          البضاعة #{index + 1}
        </p>

        {canRemove && (
          <button
            type="button"
            onClick={() => onRemove(index)}
            className="text-red-400 hover:text-red-600"
          >
            <Trash2 size={15} />
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

        {/* Product */}
        <div>
          <label className="block text-xs text-dark-600 mb-1.5">
            اسم البضاعة *
          </label>

          <input
            value={item.productName}
            onChange={(e) =>
              onUpdate(
                index,
                'productName',
                e.target.value
              )
            }
            placeholder="مثال: شروال"
            className="w-full border border-cream-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:border-gold-400"
          />
        </div>

        {/* Color */}
        <div>
          <label className="block text-xs text-dark-600 mb-1.5">
            اللون
          </label>

          <input
            value={item.color}
            onChange={(e) =>
              onUpdate(
                index,
                'color',
                e.target.value
              )
            }
            placeholder="أسود"
            className="w-full border border-cream-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:border-gold-400"
          />
        </div>

        {/* Quantity */}
        <div>
          <label className="block text-xs text-dark-600 mb-1.5">
            الكمية *
          </label>

          <input
            type="number"
            min="1"
            value={item.quantity}
            onChange={(e) =>
              onUpdate(
                index,
                'quantity',
                Math.max(0, Number(e.target.value))
              )
            }
            className="w-full border border-cream-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:border-gold-400"
          />
        </div>

        {/* Price */}
        <div>
          <label className="block text-xs text-dark-600 mb-1.5">
            سعر القطعة *
          </label>

          <input
            type="number"
            min="0"
            value={item.purchasePrice}
            onChange={(e) =>
              onUpdate(
                index,
                'purchasePrice',
                Math.max(0, Number(e.target.value))
              )
            }
            className="w-full border border-cream-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:border-gold-400"
          />
        </div>

        {/* Returned */}
        <div>
          <label className="block text-xs text-red-500 mb-1.5">
            المرتجع
          </label>

          <input
            type="number"
            min="0"
            max={item.quantity}
            value={item.returnedQuantity}
            onChange={(e) =>
              onUpdate(
                index,
                'returnedQuantity',
                Math.min(
                  Number(item.quantity || 0),
                  Math.max(0, Number(e.target.value))
                )
              )
            }
            className="w-full border border-red-200 bg-red-50 px-3 py-2.5 text-sm focus:outline-none focus:border-red-400"
          />
        </div>

        {/* Image */}
        <div>
          <label className="block text-xs text-dark-600 mb-1.5">
            رابط صورة البضاعة
          </label>

          <input
            value={item.imageUrl || ''}
            onChange={(e) =>
              onUpdate(
                index,
                'imageUrl',
                e.target.value
              )
            }
            placeholder="https://..."
            className="w-full border border-cream-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:border-gold-400"
          />
        </div>

      </div>

      {/* Product summary */}
      <div className="grid grid-cols-3 gap-2 mt-4">

        <div className="bg-cream-50 p-3">
          <p className="text-[10px] text-beige-500">
            الإجمالي
          </p>

          <p className="text-sm font-medium text-dark-800">
            {money(getItemTotal(item))} ج.م
          </p>
        </div>

        <div className="bg-red-50 p-3">
          <p className="text-[10px] text-red-400">
            قيمة المرتجع
          </p>

          <p className="text-sm font-medium text-red-600">
            {money(getReturnedValue(item))} ج.م
          </p>
        </div>

        <div className="bg-green-50 p-3">
          <p className="text-[10px] text-green-500">
            الصافي
          </p>

          <p className="text-sm font-medium text-green-700">
            {money(getNetTotal(item))} ج.م
          </p>
        </div>

      </div>

    </div>
  );
}

/* =========================================================
   SUPPLIERS PAGE
========================================================= */

export default function SuppliersPage() {

  const [suppliers, setSuppliers] =
    useState<Supplier[]>([]);

  const [stats, setStats] =
    useState<any>(null);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [expandedId, setExpandedId] =
    useState<string | null>(null);

  /* Supplier form */
  const [showSupplierForm, setShowSupplierForm] =
    useState(false);

  const [editingSupplierId, setEditingSupplierId] =
    useState<string | null>(null);

  const [supplierForm, setSupplierForm] =
    useState<SupplierForm>({
      ...emptySupplierForm,
    });

  /* Order form */
  const [showOrderForm, setShowOrderForm] =
    useState<string | null>(null);

  const [editingOrderId, setEditingOrderId] =
    useState<string | null>(null);

  const [orderForm, setOrderForm] =
    useState<OrderForm>({
      ...emptyOrderForm,
      items: [{ ...emptyProduct }],
    });

  /* =======================================================
     LOAD
  ======================================================= */

  const load = async () => {

    try {

      setLoading(true);

      const [
        suppliersResponse,
        statsResponse,
      ] = await Promise.all([
        suppliersApi.getAll(),
        suppliersApi.getStats(),
      ]);

      setSuppliers(
        suppliersResponse.data || []
      );

      setStats(
        statsResponse.data || null
      );

    } catch (error) {

      console.error(error);

      toast.error(
        'حصل خطأ في تحميل الموردين'
      );

    } finally {

      setLoading(false);

    }
  };

  useEffect(() => {
    load();
  }, []);

  /* =======================================================
     SUPPLIER
  ======================================================= */

  const openNewSupplier = () => {

    setEditingSupplierId(null);

    setSupplierForm({
      ...emptySupplierForm,
    });

    setShowSupplierForm(true);
  };

  const openEditSupplier = (
    supplier: Supplier
  ) => {

    setEditingSupplierId(
      supplier.id
    );

    setSupplierForm({
      name: supplier.name || '',
      contactPersonName:
        supplier.contactPersonName || '',
      phone: supplier.phone || '',
      whatsappNumber:
        supplier.whatsappNumber || '',
      location: supplier.location || '',
      notes: supplier.notes || '',
    });

    setShowSupplierForm(true);
  };

  const saveSupplier = async () => {

    if (!supplierForm.name.trim()) {

      toast.error(
        'اكتب اسم المصنع أو المورد'
      );

      return;
    }

    try {

      setSaving(true);

      if (editingSupplierId) {

        await suppliersApi.update(
          editingSupplierId,
          supplierForm
        );

        toast.success(
          'تم تعديل المورد'
        );

      } else {

        await suppliersApi.create(
          supplierForm
        );

        toast.success(
          'تم إضافة المورد'
        );
      }

      setShowSupplierForm(false);

      setSupplierForm({
        ...emptySupplierForm,
      });

      await load();

    } catch (error) {

      console.error(error);

      toast.error(
        'حصل خطأ أثناء حفظ المورد'
      );

    } finally {

      setSaving(false);
    }
  };

  const deleteSupplier = async (
    id: string
  ) => {

    if (
      !confirm(
        'هتحذف المورد ده وكل البضائع والطلبات الخاصة به؟'
      )
    ) {
      return;
    }

    try {

      await suppliersApi.remove(id);

      toast.success(
        'تم حذف المورد'
      );

      await load();

    } catch (error) {

      console.error(error);

      toast.error(
        'حصل خطأ أثناء حذف المورد'
      );
    }
  };

  /* =======================================================
     ORDER / PRODUCTS
  ======================================================= */

  const openNewOrder = (
    supplierId: string
  ) => {

    setEditingOrderId(null);

    setOrderForm({
      productName: '',
      orderDate:
        new Date()
          .toISOString()
          .split('T')[0],
      notes: '',
      items: [{ ...emptyProduct }],
    });

    setShowOrderForm(
      supplierId
    );
  };

  const openEditOrder = (
    supplierId: string,
    order: SupplierOrder
  ) => {

    setEditingOrderId(
      order.id
    );

    setOrderForm({
      productName:
        order.productName || '',

      orderDate:
        order.orderDate || '',

      notes:
        order.notes || '',

      items:
        order.items?.length
          ? order.items.map((item) => ({
              ...emptyProduct,
              ...item,
              returnedQuantity:
                Number(
                  (item as any)
                    .returnedQuantity || 0
                ),
            }))
          : [{ ...emptyProduct }],
    });

    setShowOrderForm(
      supplierId
    );
  };

  const addProduct = () => {

    setOrderForm((form) => ({
      ...form,

      items: [
        ...form.items,
        {
          ...emptyProduct,
        },
      ],
    }));
  };

  const removeProduct = (
    index: number
  ) => {

    setOrderForm((form) => ({
      ...form,

      items: form.items.filter(
        (_, i) => i !== index
      ),
    }));
  };

  const updateProduct = (
    index: number,
    field: keyof SupplierProduct,
    value: any
  ) => {

    setOrderForm((form) => ({

      ...form,

      items: form.items.map(
        (item, i) => {

          if (i !== index) {
            return item;
          }

          const updated = {
            ...item,
            [field]: value,
          };

          /* Returned cannot exceed quantity */
          if (
            field === 'quantity'
          ) {

            updated.returnedQuantity =
              Math.min(
                Number(value || 0),
                Number(
                  item.returnedQuantity || 0
                )
              );
          }

          if (
            field ===
            'returnedQuantity'
          ) {

            updated.returnedQuantity =
              Math.min(
                Number(
                  item.quantity || 0
                ),
                Math.max(
                  0,
                  Number(value || 0)
                )
              );
          }

          return updated;
        }
      ),
    }));
  };

  const saveOrder = async () => {

    if (
      !orderForm.productName.trim()
    ) {

      toast.error(
        'اكتب اسم البضاعة'
      );

      return;
    }

    if (
      orderForm.items.length === 0
    ) {

      toast.error(
        'ضيف بضاعة واحدة على الأقل'
      );

      return;
    }

    const invalidProduct =
      orderForm.items.some(
        (item) =>
          !item.productName.trim() ||
          Number(item.quantity) <= 0 ||
          Number(item.purchasePrice) < 0
      );

    if (invalidProduct) {

      toast.error(
        'راجع بيانات البضاعة'
      );

      return;
    }

    try {

      setSaving(true);

      /*
       * Prepare data for API
       */
      const payload = {
        productName:
          orderForm.productName,

        orderDate:
          orderForm.orderDate,

        notes:
          orderForm.notes,

        items:
          orderForm.items.map(
            (item) => ({
              ...item,

              quantity:
                Number(item.quantity),

              purchasePrice:
                Number(item.purchasePrice),

              returnedQuantity:
                Number(
                  item.returnedQuantity || 0
                ),
            })
          ),
      };

      if (editingOrderId) {

        await suppliersApi.updateOrder(
          editingOrderId,
          payload
        );

        toast.success(
          'تم تعديل البضاعة'
        );

      } else {

        await suppliersApi.createOrder(
          showOrderForm!,
          payload
        );

        toast.success(
          'تم إضافة البضاعة'
        );
      }

      setShowOrderForm(null);

      setEditingOrderId(null);

      await load();

    } catch (error) {

      console.error(error);

      toast.error(
        'حصل خطأ أثناء حفظ البضاعة'
      );

    } finally {

      setSaving(false);
    }
  };

  const deleteOrder = async (
    orderId: string
  ) => {

    if (
      !confirm(
        'هتحذف البضاعة/الطلب ده؟'
      )
    ) {
      return;
    }

    try {

      await suppliersApi.removeOrder(
        orderId
      );

      toast.success(
        'تم حذف البضاعة'
      );

      await load();

    } catch (error) {

      console.error(error);

      toast.error(
        'حصل خطأ أثناء الحذف'
      );
    }
  };

  /* =======================================================
     WHATSAPP
  ======================================================= */

  const whatsappLink = (
    number: string
  ) => {

    const clean =
      number.replace(
        /[^0-9]/g,
        ''
      );

    return `https://wa.me/${clean}`;
  };

  /* =======================================================
     RETURN TOTAL
  ======================================================= */

  const getSupplierStats = (
    supplier: Supplier
  ) => {

    let totalQuantity = 0;
    let totalReturned = 0;
    let totalSpent = 0;
    let totalNet = 0;

    supplier.orders?.forEach(
      (order) => {

        order.items?.forEach(
          (item) => {

            totalQuantity +=
              Number(
                item.quantity || 0
              );

            totalReturned +=
              Number(
                (item as any)
                  .returnedQuantity || 0
              );

            totalSpent +=
              getItemTotal(item);

            totalNet +=
              getNetTotal(item);
          }
        );
      }
    );

    return {
      totalQuantity,
      totalReturned,
      totalSpent,
      totalNet,
    };
  };

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <AdminGuard>

  <main className="relative min-h-screen pb-20 pt-28 md:pt-32">
        

        <div className="max-w-6xl mx-auto px-6">

          {/* =================================================
              HEADER
          ================================================== */}

          <div className="flex items-center justify-between gap-4 mb-8 flex-wrap ">

            <div>

              <div className="flex items-center gap-2 text-gold-500 mb-2">

                <Building2 size={16} />

                <p className="text-xs tracking-[0.4em] uppercase">
                  Suppliers
                </p>

              </div>

              <h1 className="font-display text-3xl text-dark-800">
                الموردين والمصانع
              </h1>

              <p className="text-sm text-beige-500 mt-2">
                إدارة المصانع والبضاعة والمشتريات والمرتجعات
              </p>

            </div>

            <button
              type="button"
              onClick={openNewSupplier}
              className="btn-luxury text-xs flex items-center gap-2"
            >
              <Plus size={16} />

              إضافة مورد
            </button>

          </div>

          {/* =================================================
              STATS
          ================================================== */}

          {stats && (

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">

              <div className="bg-white border border-cream-200 p-4">

                <p className="font-display text-2xl text-dark-800">
                  {stats.totalSuppliers || suppliers.length}
                </p>

                <p className="text-xs text-beige-500 mt-1">
                  عدد الموردين
                </p>

              </div>

              <div className="bg-white border border-cream-200 p-4">

                <p className="font-display text-2xl text-dark-800">
                  {stats.totalOrders || 0}
                </p>

                <p className="text-xs text-beige-500 mt-1">
                  إجمالي الطلبات
                </p>

              </div>

              <div className="bg-white border border-cream-200 p-4">

                <p className="font-display text-2xl text-dark-800">
                  {money(stats.totalSpent || 0)}
                </p>

                <p className="text-xs text-beige-500 mt-1">
                  إجمالي المشتريات
                </p>

              </div>

              <div className="bg-white border border-cream-200 p-4">

                <p className="font-display text-2xl text-dark-800">
                  {suppliers.reduce(
                    (sum, supplier) =>
                      sum +
                      getSupplierStats(
                        supplier
                      ).totalReturned,
                    0
                  )}
                </p>

                <p className="text-xs text-beige-500 mt-1">
                  إجمالي القطع المرتجعة
                </p>

              </div>

            </div>
          )}

          {/* =================================================
              LOADING
          ================================================== */}

          {loading ? (

            <div className="space-y-4">

              {[1, 2, 3].map(
                (item) => (
                  <div
                    key={item}
                    className="h-28 bg-cream-200 animate-pulse"
                  />
                )
              )}

            </div>

          ) : suppliers.length === 0 ? (

            /* =================================================
                EMPTY
            ================================================== */

            <div className="text-center py-20 border border-dashed border-cream-300">

              <Package
                size={40}
                className="mx-auto mb-4 text-cream-300"
              />

              <h2 className="text-lg text-dark-700 mb-2">
                لا يوجد موردين
              </h2>

              <p className="text-sm text-beige-400 mb-6">
                ابدأ بإضافة أول مصنع أو مورد
              </p>

              <button
                type="button"
                onClick={openNewSupplier}
                className="btn-luxury inline-flex items-center gap-2 text-xs"
              >
                <Plus size={15} />

                إضافة أول مورد
              </button>

            </div>

          ) : (

            /* =================================================
                SUPPLIERS
            ================================================== */

            <div className="space-y-4">

              {suppliers.map(
                (supplier) => {

                  const supplierStats =
                    getSupplierStats(
                      supplier
                    );

                  const expanded =
                    expandedId ===
                    supplier.id;

                  return (

                    <div
                      key={supplier.id}
                      className="bg-white border border-cream-200"
                    >

                      {/* =======================================
                          SUPPLIER HEADER
                      ======================================== */}

                      <div className="p-5">

                        <div className="flex items-start justify-between gap-4">

                          <div className="flex-1">

                            <button
                              type="button"
                              onClick={() =>
                                setExpandedId(
                                  expanded
                                    ? null
                                    : supplier.id
                                )
                              }
                              className="flex items-center gap-2 font-display text-xl text-dark-800 hover:text-gold-600"
                            >

                              {supplier.name}

                              {expanded ? (
                                <ChevronUp size={18} />
                              ) : (
                                <ChevronDown size={18} />
                              )}

                            </button>

                            <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-beige-500">

                              {supplier.contactPersonName && (

                                <span className="flex items-center gap-1">

                                  <User size={13} />

                                  {supplier.contactPersonName}

                                </span>

                              )}

                              {supplier.phone && (

                                <a
                                  href={`tel:${supplier.phone}`}
                                  className="flex items-center gap-1 hover:text-gold-600"
                                >

                                  <Phone size={13} />

                                  {supplier.phone}

                                </a>

                              )}

                              {supplier.location && (

                                <span className="flex items-center gap-1">

                                  <MapPin size={13} />

                                  {supplier.location}

                                </span>

                              )}

                            </div>

                          </div>

                          {/* Actions */}

                          <div className="flex items-center gap-1">

                            {supplier.whatsappNumber && (

                              <a
                                href={whatsappLink(
                                  supplier.whatsappNumber
                                )}
                                target="_blank"
                                rel="noreferrer"
                                className="p-2 text-green-500 hover:bg-green-50"
                                title="WhatsApp"
                              >

                                <MessageCircle size={17} />

                              </a>

                            )}

                            <button
                              type="button"
                              onClick={() =>
                                openEditSupplier(
                                  supplier
                                )
                              }
                              className="p-2 text-beige-400 hover:text-gold-500"
                              title="تعديل المورد"
                            >

                              <Edit2 size={16} />

                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                deleteSupplier(
                                  supplier.id
                                )
                              }
                              className="p-2 text-beige-400 hover:text-red-500"
                              title="حذف المورد"
                            >

                              <Trash2 size={16} />

                            </button>

                          </div>

                        </div>

                        {/* Supplier numbers */}

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-5">

                          <div className="bg-cream-50 p-3">

                            <p className="text-[10px] text-beige-500">
                              الطلبات
                            </p>

                            <p className="text-sm font-medium">
                              {supplier.totalOrders || supplier.orders?.length || 0}
                            </p>

                          </div>

                          <div className="bg-cream-50 p-3">

                            <p className="text-[10px] text-beige-500">
                              إجمالي القطع
                            </p>

                            <p className="text-sm font-medium">
                              {supplierStats.totalQuantity}
                            </p>

                          </div>

                          <div className="bg-red-50 p-3">

                            <p className="text-[10px] text-red-400">
                              المرتجع
                            </p>

                            <p className="text-sm font-medium text-red-600">
                              {supplierStats.totalReturned}
                            </p>

                          </div>

                          <div className="bg-green-50 p-3">

                            <p className="text-[10px] text-green-500">
                              الصافي
                            </p>

                            <p className="text-sm font-medium text-green-700">
                              {money(
                                supplierStats.totalNet
                              )}{' '}
                              ج.م
                            </p>

                          </div>

                        </div>

                      </div>

                      {/* =======================================
                          ORDERS
                      ======================================== */}

                      {expanded && (

                        <div className="border-t border-cream-200 bg-cream-50 p-5">

                          <div className="flex items-center justify-between mb-5">

                            <div>

                              <p className="text-xs tracking-widest uppercase text-dark-600">
                                البضاعة والمشتريات
                              </p>

                              <p className="text-xs text-beige-400 mt-1">
                                كل المنتجات التي أخذتها من المورد
                              </p>

                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                openNewOrder(
                                  supplier.id
                                )
                              }
                              className="bg-black text-white text-xs flex items-center gap-1.5 py-2 px-3"
                            >

                              <Plus size={13} />

                              إضافة بضاعة

                            </button>

                          </div>

                          {!supplier.orders ||
                          supplier.orders.length === 0 ? (

                            <div className="text-center py-10 border border-dashed border-cream-300">

                              <ShoppingBag
                                size={30}
                                className="mx-auto mb-3 text-cream-300"
                              />

                              <p className="text-sm text-beige-400">
                                لا توجد بضاعة مسجلة لهذا المورد
                              </p>

                              <button
                                type="button"
                                onClick={() =>
                                  openNewOrder(
                                    supplier.id
                                  )
                                }
                                className="text-gold-600 text-xs mt-3"
                              >
                                + إضافة أول بضاعة
                              </button>

                            </div>

                          ) : (

                            <div className="space-y-4">

                              {supplier.orders.map(
                                (order) => {

                                  const orderItems =
                                    order.items || [];

                                  const totalQuantity =
                                    orderItems.reduce(
                                      (sum, item) =>
                                        sum +
                                        Number(
                                          item.quantity || 0
                                        ),
                                      0
                                    );

                                  const totalReturned =
                                    orderItems.reduce(
                                      (sum, item) =>
                                        sum +
                                        Number(
                                          item.returnedQuantity || 0
                                        ),
                                      0
                                    );

                                  const totalValue =
                                    orderItems.reduce(
                                      (sum, item) =>
                                        sum +
                                        getItemTotal(
                                          item
                                        ),
                                      0
                                    );

                                  const netValue =
                                    orderItems.reduce(
                                      (sum, item) =>
                                        sum +
                                        getNetTotal(
                                          item
                                        ),
                                      0
                                    );

                                  return (

                                    <div
                                      key={order.id}
                                      className="bg-white border border-cream-200"
                                    >

                                      <div className="p-4">

                                        <div className="flex items-start justify-between gap-4">

                                          <div>

                                            <div className="flex items-center gap-3">

                                              <h3 className="font-medium text-dark-800">
                                                {order.productName}
                                              </h3>

                                              {order.orderDate && (

                                                <span className="text-[11px] text-beige-400">
                                                  {order.orderDate}
                                                </span>

                                              )}

                                            </div>

                                            {order.notes && (

                                              <p className="text-xs text-beige-500 mt-1">
                                                {order.notes}
                                              </p>

                                            )}

                                          </div>

                                          <div className="flex items-center gap-1">

                                            <button
                                              type="button"
                                              onClick={() =>
                                                openEditOrder(
                                                  supplier.id,
                                                  order
                                                )
                                              }
                                              className="p-2 text-beige-400 hover:text-gold-500"
                                              title="تعديل"
                                            >
                                              <Edit2 size={15} />
                                            </button>

                                            <button
                                              type="button"
                                              onClick={() =>
                                                deleteOrder(
                                                  order.id
                                                )
                                              }
                                              className="p-2 text-beige-400 hover:text-red-500"
                                              title="حذف"
                                            >
                                              <Trash2 size={15} />
                                            </button>

                                          </div>

                                        </div>

                                        {/* Items */}

                                        <div className="space-y-2 mt-4">

                                          {orderItems.map(
                                            (item, index) => (

                                              <div
                                                key={
                                                  item.id ||
                                                  index
                                                }
                                                className="border border-cream-200 p-3"
                                              >

                                                <div className="flex items-center justify-between gap-4">

                                                  <div className="flex items-center gap-3">

                                                    {item.imageUrl ? (

                                                      <img
                                                        src={
                                                          item.imageUrl
                                                        }
                                                        alt={
                                                          item.productName
                                                        }
                                                        className="w-12 h-14 object-cover border border-cream-200"
                                                      />

                                                    ) : (

                                                      <div className="w-12 h-14 bg-white flex items-center justify-center">
                                                        <Package
                                                          size={16}
                                                          className="text-cream-300"
                                                        />
                                                      </div>

                                                    )}

                                                    <div>

                                                      <p className="text-sm font-medium text-dark-800">
                                                        {item.productName}
                                                      </p>

                                                      {item.color && (

                                                        <p className="text-xs text-beige-500">
                                                          اللون: {item.color}
                                                        </p>

                                                      )}

                                                    </div>

                                                  </div>

                                                  <div className="flex flex-wrap items-center justify-end gap-4 text-xs">

                                                    <div>
                                                      <span className="text-beige-400">
                                                        الكمية
                                                      </span>
                                                      <p className="font-medium">
                                                        {item.quantity}
                                                      </p>
                                                    </div>

                                                    <div>
                                                      <span className="text-beige-400">
                                                        السعر
                                                      </span>
                                                      <p className="font-medium">
                                                        {money(
                                                          item.purchasePrice
                                                        )}{' '}
                                                        ج.م
                                                      </p>
                                                    </div>

                                                    <div>
                                                      <span className="text-red-400">
                                                        المرتجع
                                                      </span>
                                                      <p className="font-medium text-red-600">
                                                        {item.returnedQuantity || 0}
                                                      </p>
                                                    </div>

                                                    <div>
                                                      <span className="text-green-500">
                                                        الصافي
                                                      </span>
                                                      <p className="font-medium text-green-700">
                                                        {getNetQuantity(
                                                          item
                                                        )}
                                                      </p>
                                                    </div>

                                                  </div>

                                                </div>

                                              </div>

                                            )
                                          )}

                                        </div>

                                        {/* Order totals */}

                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-4">

                                          <div className="bg-cream-50 p-3">

                                            <p className="text-[10px] text-beige-500">
                                              الكمية
                                            </p>

                                            <p className="font-medium text-sm">
                                              {totalQuantity}
                                            </p>

                                          </div>

                                          <div className="bg-red-50 p-3">

                                            <p className="text-[10px] text-red-400">
                                              المرتجع
                                            </p>

                                            <p className="font-medium text-sm text-red-600">
                                              {totalReturned}
                                            </p>

                                          </div>

                                          <div className="bg-cream-50 p-3">

                                            <p className="text-[10px] text-beige-500">
                                              قبل المرتجع
                                            </p>

                                            <p className="font-medium text-sm">
                                              {money(
                                                totalValue
                                              )}{' '}
                                              ج.م
                                            </p>

                                          </div>

                                          <div className="bg-green-50 p-3">

                                            <p className="text-[10px] text-green-500">
                                              الصافي
                                            </p>

                                            <p className="font-medium text-sm text-green-700">
                                              {money(
                                                netValue
                                              )}{' '}
                                              ج.م
                                            </p>

                                          </div>

                                        </div>

                                      </div>

                                    </div>

                                  );
                                }
                              )}

                            </div>

                          )}

                        </div>

                      )}

                    </div>

                  );
                }
              )}

            </div>

          )}

        </div>

        {/* =================================================
            SUPPLIER FORM
        ================================================== */}

        {showSupplierForm && (

          <div className="fixed inset-0 bg-dark-900/60 z-[60] flex items-center justify-center p-4">

            <div className="bg-cream-50 w-full max-w-xl max-h-[92vh] overflow-y-auto">

              <div className="sticky top-0 z-10 bg-cream-50 border-b border-cream-200 px-6 py-4 flex items-center justify-between">

                <div>

                  <h2 className="font-display text-xl text-dark-800">
                    {editingSupplierId
                      ? 'تعديل المورد'
                      : 'إضافةالبابل مورد جديد'}
                  </h2>

                  <p className="text-xs text-beige-400 mt-1">
                    بيانات المصنع أو المورد
                  </p>

                </div>

                <button
                  type="button"
                  onClick={() =>
                    setShowSupplierForm(false)
                  }
                  className="text-dark-700 hover:text-red-500"
                >
                  <X size={20} />
                </button>

              </div>

              <div className="px-6 py-6 space-y-4">

                {/* Name */}

                <div>

                  <label className="block text-xs tracking-widest uppercase text-dark-600 mb-1.5">
                    اسم المصنع / المورد *
                  </label>

                  <input
                    value={supplierForm.name}
                    onChange={(e) =>
                      setSupplierForm(
                        (form) => ({
                          ...form,
                          name: e.target.value,
                        })
                      )
                    }
                    placeholder="مثال: مصنع حورس"
                    className="w-full border border-cream-300 bg-white px-3 py-3 text-sm focus:outline-none focus:border-gold-400"
                  />

                </div>

                {/* Contact */}

                <div>

                  <label className="block text-xs tracking-widest uppercase text-dark-600 mb-1.5">
                    اسم الشخص المسؤول
                  </label>

                  <input
                    value={
                      supplierForm.contactPersonName
                    }
                    onChange={(e) =>
                      setSupplierForm(
                        (form) => ({
                          ...form,
                          contactPersonName:
                            e.target.value,
                        })
                      )
                    }
                    placeholder="مثال: أحمد محمد"
                    className="w-full border border-cream-300 bg-white px-3 py-3 text-sm focus:outline-none focus:border-gold-400"
                  />

                </div>

                {/* Phone */}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                  <div>

                    <label className="block text-xs tracking-widest uppercase text-dark-600 mb-1.5">
                      رقم التليفون
                    </label>

                    <input
                      value={
                        supplierForm.phone
                      }
                      onChange={(e) =>
                        setSupplierForm(
                          (form) => ({
                            ...form,
                            phone:
                              e.target.value,
                          })
                        )
                      }
                      placeholder="01012345678"
                      className="w-full border border-cream-300 bg-white px-3 py-3 text-sm focus:outline-none focus:border-gold-400"
                    />

                  </div>

                  <div>

                    <label className="block text-xs tracking-widest uppercase text-dark-600 mb-1.5">
                      رقم WhatsApp
                    </label>

                    <input
                      value={
                        supplierForm.whatsappNumber
                      }
                      onChange={(e) =>
                        setSupplierForm(
                          (form) => ({
                            ...form,
                            whatsappNumber:
                              e.target.value,
                          })
                        )
                      }
                      placeholder="201012345678"
                      className="w-full border border-cream-300 bg-white px-3 py-3 text-sm focus:outline-none focus:border-gold-400"
                    />

                  </div>

                </div>

                {/* Location */}

                <div>

                  <label className="block text-xs tracking-widest uppercase text-dark-600 mb-1.5">
                    المكان
                  </label>

                  <input
                    value={
                      supplierForm.location
                    }
                    onChange={(e) =>
                      setSupplierForm(
                        (form) => ({
                          ...form,
                          location:
                            e.target.value,
                        })
                      )
                    }
                    placeholder="مثال: المحلة الكبرى"
                    className="w-full border border-cream-300 bg-white px-3 py-3 text-sm focus:outline-none focus:border-gold-400"
                  />

                </div>

                {/* Notes */}

                <div>

                  <label className="block text-xs tracking-widest uppercase text-dark-600 mb-1.5">
                    ملاحظات
                  </label>

                  <textarea
                    value={
                      supplierForm.notes
                    }
                    onChange={(e) =>
                      setSupplierForm(
                        (form) => ({
                          ...form,
                          notes:
                            e.target.value,
                        })
                      )
                    }
                    rows={4}
                    placeholder="أي معلومات إضافية..."
                    className="w-full border border-cream-300 bg-white px-3 py-3 text-sm focus:outline-none focus:border-gold-400 resize-none"
                  />

                </div>

                {/* Buttons */}

                <div className="flex gap-3 pt-3">

                  <button
                    type="button"
                    disabled={saving}
                    onClick={saveSupplier}
                    className="btn-luxury flex-1 disabled:opacity-50"
                  >
                    {saving
                      ? 'جاري الحفظ...'
                      : editingSupplierId
                        ? 'حفظ التعديل'
                        : 'إضافة المورد'}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setShowSupplierForm(false)
                    }
                    className="bg-black text-white flex-1"
                  >
                    إلغاء
                  </button>

                </div>

              </div>

            </div>

          </div>

        )}

        {/* =================================================
            PRODUCT / ORDER FORM
        ================================================== */}

        {showOrderForm && (

          <div className="fixed inset-0 bg-dark-900/60 z-[60] flex items-center justify-center p-4">

            <div className="bg-cream-50 w-full max-w-4xl max-h-[94vh] overflow-y-auto">

              {/* Header */}

              <div className="sticky top-0 z-10 bg-cream-50 border-b border-cream-200 px-6 py-4 flex items-center justify-between">

                <div>

                  <h2 className="font-display text-xl text-dark-800">
                    {editingOrderId
                      ? 'تعديل البضاعة'
                      : 'إضافة بضاعة جديدة'}
                  </h2>

                  <p className="text-xs text-beige-400 mt-1">
                    سجل البضاعة التي أخذتها من المورد
                  </p>

                </div>

                <button
                  type="button"
                  onClick={() =>
                    setShowOrderForm(null)
                  }
                  className="text-dark-700 hover:text-red-500"
                >
                  <X size={20} />
                </button>

              </div>

              <div className="px-6 py-6 space-y-5">

                {/* Main product */}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                  <div>

                    <label className="block text-xs tracking-widest uppercase text-dark-600 mb-1.5">
                      اسم البضاعة *
                    </label>

                    <input
                      value={
                        orderForm.productName
                      }
                      onChange={(e) =>
                        setOrderForm(
                          (form) => ({
                            ...form,
                            productName:
                              e.target.value,
                          })
                        )
                      }
                      placeholder="مثال: شروال رجالي"
                      className="w-full border border-cream-300 bg-white px-3 py-3 text-sm focus:outline-none focus:border-gold-400"
                    />

                  </div>

                  <div>

                    <label className="block text-xs tracking-widest uppercase text-dark-600 mb-1.5">
                      تاريخ الشراء
                    </label>

                    <input
                      type="date"
                      value={
                        orderForm.orderDate
                      }
                      onChange={(e) =>
                        setOrderForm(
                          (form) => ({
                            ...form,
                            orderDate:
                              e.target.value,
                          })
                        )
                      }
                      className="w-full border border-cream-300 bg-white px-3 py-3 text-sm focus:outline-none focus:border-gold-400"
                    />

                  </div>

                </div>

                {/* Products */}

                <div>

                  <div className="flex items-center justify-between mb-3">

                    <div>

                      <p className="text-xs tracking-widest uppercase text-dark-700">
                        تفاصيل البضاعة
                      </p>

                      <p className="text-xs text-beige-400 mt-1">
                        الكمية والسعر والمرتجع
                      </p>

                    </div>

                    <button
                      type="button"
                      onClick={addProduct}
                      className="text-xs text-gold-600 flex items-center gap-1.5 hover:text-gold-700"
                    >

                      <Plus size={13} />

                      إضافة لون / صنف

                    </button>

                  </div>

                  <div className="space-y-3">

                    {orderForm.items.map(
                      (item, index) => (

                        <ProductItemCard
                          key={index}
                          item={item}
                          index={index}
                          canRemove={
                            orderForm.items.length >
                            1
                          }
                          onUpdate={
                            updateProduct
                          }
                          onRemove={
                            removeProduct
                          }
                        />

                      )
                    )}

                  </div>

                </div>

                {/* Notes */}

                <div>

                  <label className="block text-xs tracking-widest uppercase text-dark-600 mb-1.5">
                    ملاحظات
                  </label>

                  <textarea
                    value={
                      orderForm.notes
                    }
                    onChange={(e) =>
                      setOrderForm(
                        (form) => ({
                          ...form,
                          notes:
                            e.target.value,
                        })
                      )
                    }
                    rows={3}
                    placeholder="مثال: تم استلام البضاعة يوم الخميس..."
                    className="w-full border border-cream-300 bg-white px-3 py-3 text-sm focus:outline-none focus:border-gold-400 resize-none"
                  />

                </div>

                {/* Buttons */}

                <div className="flex gap-3 pt-2">

                  <button
                    type="button"
                    disabled={saving}
                    onClick={saveOrder}
                    className="btn-luxury flex-1 disabled:opacity-50"
                  >
                    {saving
                      ? 'جاري الحفظ...'
                      : editingOrderId
                        ? 'حفظ التعديل'
                        : 'حفظ البضاعة'}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setShowOrderForm(null)
                    }
                    className="bg-black text-white flex-1"
                  >
                    إلغاء
                  </button>

                </div>

              </div>

            </div>

          </div>

        )}

      </main>

    </AdminGuard>
  );
}