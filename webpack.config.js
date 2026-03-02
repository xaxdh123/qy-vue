/**
 * create_at 2023-11-23 暂时先不用webpack打包
 */

const { VueLoaderPlugin } = require('vue-loader')
const HtmlWebpackPlugin = require('html-webpack-plugin')
const webpack = require('webpack')
const process = require('process')
const clc = require('cli-color')

const handler = (percentage, message, ...args) => {
  process.stdout.write('\x1B[2K\x1B[0F');
  console.log(`${clc.greenBright('【打包中】')}进度:${(percentage * 100).toFixed(3)}%`, message, `正在打包:${clc.greenBright(args.at(-1))}`)
}

module.exports = {
  resolve: {
    extensions: ['.js', '.jsx', '.json', '.ts', '.vue']
  },
  module: {
    rules: [
      {
        test: /\.(ts|tsx)$/,
        exclude: /node_modules/,
        use: [
          'babel-loader',
          {
            loader: 'ts-loader'
          }
        ]
      },
      {
        test: /\.(js)$/,
        exclude: /node_modules/,
        use: [
          'babel-loader',
        ]
      },
      {
        test: /\.vue$/,
        use: [
          'vue-loader'
        ]
      },
      {
        test: /\.css$/,
        use: ['vue-style-loader', 'css-loader']
      },
      {
        test: /\.s(c|a)ss$/,
        use: [
          'vue-style-loader',
          'css-loader',
          {
            loader: 'sass-loader'
          }
        ]
      },
      {
        test: /\.(png|jpg|gif|svg|ico)$/,
        use: [
          {
            loader: 'url-loader',
            options: {
              esModule: false,
              limit: 1024
            }
          }
        ]
      }
    ]
  },
  plugins: [
    new VueLoaderPlugin(),
    new HtmlWebpackPlugin(),
    new webpack.ProgressPlugin(handler)
  ]
}
