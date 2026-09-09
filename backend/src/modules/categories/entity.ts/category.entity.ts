import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
  UpdateDateColumn, OneToMany
} from 'typeorm';
import { Product } from '../../products/entity/product.entity';

export enum CategoryGender {
  MEN = 'men',
  WOMEN = 'women',
  UNISEX = 'unisex',
}

// لازم القيم هنا تطابق تماماً القيم الموجودة فعلياً في enum
// categories_type_enum على مستوى الداتابيز، وإلا TypeORM هيحاول
// "يصلح" الجدول عند كل تشغيل ويطيح بأي قيمة مش معرّفة هنا.
export enum CategoryType {
  SNEAKERS = 'sneakers',
  TSHIRT   = 'tshirt',
  PANTS    = 'pants',
  HOODIE   = 'hoodie',
  SOCKS    = 'socks',
}

@Entity('categories')
export class Category {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  nameAr: string;

  @Column()
  nameEn: string;

  @Column({ type: 'enum', enum: CategoryGender, default: CategoryGender.UNISEX })
  gender: CategoryGender;

  @Column({ type: 'enum', enum: CategoryType, nullable: true })
  type: CategoryType;

  @Column({ nullable: true })
  slug: string;

  @Column({ nullable: true })
  imageUrl: string;

  @OneToMany(() => Product, (product) => product.category)
  products: Product[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}