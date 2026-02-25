export * from '@qiyin/enum'

export const ROUTE_NAME_ENUM = {
  ORDER_DETAIL_ROUTE: 'OrderDetail',
  ORDER_ROUTE: 'Order',
  AFTER_ROUTE: 'After',
  AFTER_APPEND_ROUTE: 'AfterAppend',
  AFTER_EDIT_ROUTE: 'AfterEdit',
  AFTER_DETAIL_ROUTE: 'AfterDetail',
  AFTER_SALE_ROUTE: 'AfterSale',
  IAMGE_EDIT_ROUTE: 'EditImage',
  IAMGE_DETAIL_ROUTE: 'DetailImage',
  IAMGE_APPEND_ROUTE: 'AppendImage',
  IAMGE_ROUTE: 'Images',
  NEWS_EDIT_ROUTE: 'EditNews',
  NEWS_DETAIL_ROUTE: 'DetailNews',
  NEWS_APPEND_ROUTE: 'AppendNews',
  NEWS_ROUTE: 'News',
  ADDRESS_EDIT_ROUTE: 'EditAddress',
  ADDRESS_DETAIL_ROUTE: 'DetailAddress',
  ADDRESS_APPEND_ROUTE: 'AppendAddress',
  ADDRESS_ROUTE: 'Address',
  MEMBER_EDIT_ROUTE: 'EditMember',
  MEMBER_DETAIL_ROUTE: 'DetailMember',
  MEMBER_APPEND_ROUTE: 'AppendMember',
  MEMBER_ROUTE: 'Member',
  WAREHOUSE_EDIT_ROUTE: 'EditWareHouse',
  WAREHOUSE_DETAIL_ROUTE: 'DetailWareHouse',
  WAREHOUSE_APPEND_ROUTE: 'AppendWareHouse',
  WAREHOUSE_ROUTE: 'WareHouseList',
  SUGGEST_DETAIL_ROUTE: 'DetailSuggest',
  SUGGEST_ROUTE: 'SuggestList'
}

export const SETUP_ENUM = {
  SETUP_ATTR: 'appendAttribute_save',
  SETUP_MATERIAL: 'appendMaterial_save',
  SETUP_CRAFT: 'appendCraft_save',
  SETUP_PRODUCT: 'appendProduct_save',
  SETUP_WIDGET: 'appendWidget_save',
  SETUP_PROCESS: 'process_save',
  SETUP_WORKSHOP: 'workshop_save',
  SETUP_MACHINE: 'machine_save',
  SETUP_ADDRESS: 'address_save',
  SETUP_PROCESSFLOW: 'processflow_save',
  SETUP_PROCESSCATE: 'processcate_save',
  SETUP_COMMODITY: 'commodity_save'
}

export const orderMenu = {
  0: '全部订单',
  1: '待付款',
  2: '已付款',
  3: '生产中',
  4: '已发货',
  5: '已收货',
  6: '已取消',
  7: '售后处理中',
  8: '已完成',
  15: '异常'
}
export const orderType = [
  {
    label: '待付款',
    value: 1
  },
  {
    label: '已付款',
    value: 2
  },
  {
    label: '生产中',
    value: 3
  },
  {
    label: '已发货',
    value: 4
  },
  {
    label: '已收货',
    value: 5
  },
  {
    label: '已取消',
    value: 6
  },
  {
    label: '售后处理中',
    value: 7
  },
  {
    label: '已完成',
    value: 8
  },
  {
    label: '异常',
    value: 15
  }
]
