<script lang="ts">
import AppAPI from '@/api/generated__/App.ts'
export default {
  globalData: {
    // baseUrl: "https://admin.wzhxky.com/market-api",五星
    // baseUrl: "https://www.wzhxky.com/uni_quo/web",五星
    // baseUrl: "https://private.qiyinbz.com:31415/market-api",
    // prodUrl: "https://qiyinbz.com/uni_quo/web",
    // baseUrl: 'http://192.168.22.119:31800',
    // prodUrl:'http://192.168.22.110:31900/uni_quo/web',
    // baseUrl: 'https://xclc-admin.inklinking.com/market-api',心触礼创
    // prodUrl:'https://xclc.inklinking.com/uni_quo/web',
    baseUrl: 'https://xclc-admin.inklinking.com/market-api',
    prodUrl:'https://xclc.inklinking.com/uni_quo/web',
    color:'',
    name:'起印科技'
  },
  onLoad: async () => {
  
  },
  onLaunch: async () => {
    console.log('onLaunch')
    console.log(uni.getAccountInfoSync().miniProgram,555)
  },
  onShow: async () => {
    
    const res = await AppAPI.getPicList({
      category: ['GC-PIC-TARBARTB', 'GC-PIC-TABBARXZTB', 'GC-PIC-XCXZS']
    })
    if(res.data['GC-PIC-TARBARTB']){
      res.data['GC-PIC-TARBARTB'].forEach((item,index)=>{
        if(index<3){
          uni.setTabBarItem({
          index:index,
          iconPath:item.picUrl,
          selectedIconPath:res.data['GC-PIC-TABBARXZTB'][index].picUrl
        })
        }
        
      })
    }
    if(res.data['GC-PIC-XCXZS']){
      uni.setTabBarStyle ({
        selectedColor:res.data['GC-PIC-XCXZS'][0].value
      })
      const app=getApp()
      app.globalData.color=res.data['GC-PIC-XCXZS'][0].value
      console.log(res,66)
    }
    
  },
  onHide: () => {
    console.log('App Hide')
  }
}
</script>
<style lang="scss">
@import 'uview-plus/index.scss';
@import 'tailwindcss/components';
@import 'tailwindcss/utilities';
</style>
