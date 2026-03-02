#!/bin/sh

# 前端打包函数
function build_front {
    echo " pnpm run -C packages/$1 build:prod "
    case $1 in
        permission|foundation|production|quotation|repository|erp|market|app|resource|quotate-page)
            pnpm run -C packages/$1 build:prod
        ;;
        uni_quo)
            pnpm run -C packages/uni-app-market-quote build:prod
        ;;
        all)
            # 打包所有前端模块
            build_front permission
            build_front foundation
            build_front quotation
            build_front erp
            build_front production
            build_front repository
            build_front market
            build_front app
            build_front uni_quo
            build_front resource
            build_front quotate-page
        ;;
        h)
         echo "help 指令 以下: [permission foundation quotation erp production repository market app uni_quo resource quotate-page all]"
        ;;
        *)
            echo "未知的前端模块: $1 [permission foundation quotation erp production repository market app uni_quo resource quotate-page all]"
            exit 1
        ;;
    esac
}
cd /www/wwwroot/qy-workspace
git pull
echo "拉取成功,等待编译..."
sleep 1
build_front "$1"
