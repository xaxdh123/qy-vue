const { merge } = require('webpack-merge')
const path = require('path')
const defaultConfig = require('../../webpack.config')
const webpack = require('webpack')

const config = {
  entry: {
    path: './src/main.js'
  },
  output: {
    filename: 'assets/js/[name].[contenthash:16].js',
    path: path.resolve(__dirname, './webpack-bundle')
  },
  resolve: {
    alias: {
      // 设置路径
      '~': path.resolve(__dirname, './'),
      '@api': path.resolve(__dirname, './src/api/__generated__'),
      // 设置别名
      '@': path.resolve(__dirname, './src'),
      '@const': path.resolve(__dirname, './src/utils/constant'),
      '@qiyin': path.resolve(__dirname, '../qiyin'),
      Svg: path.resolve(__dirname, './src/assets/svg')
    }
  }
}

module.exports = merge(config, defaultConfig)
