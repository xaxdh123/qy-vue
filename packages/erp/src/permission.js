import router from './router'
import routeGuard from '@qiyin/frame/permission'
import useUserStore from './store/modules/user'
import { getUserShops, getErpShopList } from '@/api/login'
routeGuard(router, async () => {
    const userStore = useUserStore()
    let shops = []
    if (['admin', 'manageAll', 'aftersaler'].some((i) => userStore.roles.includes(i))) {
        const res = await getErpShopList({
            page: 1,
            pageSize: 999
        })
        shops = res?.data?.records
        
    } else {
        const res1 = await getUserShops()
        shops = res1?.data
    }
    userStore.setUserShops(shops || [])
})
