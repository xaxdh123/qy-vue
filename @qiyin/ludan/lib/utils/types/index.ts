export type CodeTemplate<T = string> = T extends string ? `${T}-${string}` : never;

export interface GlobalConfigItem {
  idConfig: number,
  category: number,
  globalKey: string,
  globalValue: string
}

export type GlobalConfig = GlobalConfigItem[]

export type ElementType<T> = T extends (infer U)[] ? ElementType<U> : T;
