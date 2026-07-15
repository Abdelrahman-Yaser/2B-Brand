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
