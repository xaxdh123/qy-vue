// test/setup.ts
import { config } from '@vue/test-utils';
import ElementPlus from 'element-plus'; // 如果是 Element Plus
import 'element-plus/dist/index.css';  // 引入样式（可选，根据测试需求）
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

// 全局注册 Element UI 插件
config.global.plugins = [ElementPlus];
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  config.global.components[key] = component;
}