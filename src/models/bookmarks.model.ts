import { randomUUID } from 'crypto';
import moment from 'moment';
import { BaseEntity, BeforeInsert, Column, Entity, PrimaryColumn } from 'typeorm';

export interface IBookmarks {
  id?: string;
  bookmarks?: string;
  lastAccessed?: Date;
  lastUpdated?: Date;
  version?: string;
}

@Entity()
export class Bookmarks extends BaseEntity implements IBookmarks {
  @PrimaryColumn('uuid')
  id: string;

  @Column({
    type: 'text',
    default: null,
  })
  bookmarks: string;

  @Column({
    type: Date,
    default: moment().format('YYYY-MM-DD hh:mm:ss'),
  })
  lastAccessed: Date;

  @Column({
    type: Date,
    default: moment().format('YYYY-MM-DD hh:mm:ss'),
  })
  lastUpdated: Date;

  @Column({
    type: String,
    length: 6,
  })
  version: string;

  @BeforeInsert()
  generateUuid() {
    this.id = randomUUID().replace(/-/g, '');
  }

  static construct<T>(this: new () => T, params: Partial<T>): T {
    return Object.assign(new this(), params);
  }
}
