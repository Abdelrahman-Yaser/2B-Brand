import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
  UpdateDateColumn, OneToMany
} from 'typeorm';
import { Product } from '../../products/product.entity';

export enum CategoryGender {
  MEN = 'men',
  WOMEN = 'women',
  UNISEX = 'unisex',
}

// Mirrors ProductType values on purpose (sneakers/tshirt/pants) so a
// category can be filtered/matched against products by string equality,
// without importing product.entity.ts here and risking a circular import
// (product.entity.ts already imports Category).
export enum CategoryType {
  SNEAKERS = 'sneakers',
  TSHIRT = 'tshirt',
  PANTS = 'pants',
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