<template>
  <div class="bg-[#f0f2f4] h-full overflow-hidden w-full p-0">
    <div
      id="sidebar"
      class="sidebar-nav fade fixed top-[96px]"
      style="height: 88%"
    >
      <div
        class="modal-dialog h-100 sidebar-nav-inner bg-white overflow-hidden"
      >
        <div class="sidebar-menu flex-fill">
          <div class="sidebar-scroll">
            <div class="sidebar-menu-inner pt-5 text-[16px]">
              <ul>
                <li class="sidebar-item" @click="scrollToSection('item1')">
                  <a>
                    <i class="iconfont icon-category icon-fw icon-lg"></i>
                    <span class="text-gray-800">AI设计工具</span>
                  </a>
                </li>
                <li class="sidebar-item" @click="scrollToSection('item2')">
                  <a>
                    <i class="iconfont icon-category icon-fw icon-lg"></i>
                    <span class="text-gray-800">AI图片插画生成</span>
                  </a>
                </li>
                <li class="sidebar-item" @click="scrollToSection('item3')">
                  <a>
                    <i class="iconfont icon-category icon-fw icon-lg"></i>
                    <span class="text-gray-800">常用AI图像工具</span>
                  </a>
                </li>
                <li class="sidebar-item" @click="scrollToSection('item4')">
                  <a>
                    <i class="iconfont icon-category icon-fw icon-lg"></i>
                    <span class="text-gray-800">AI音频工具</span>
                  </a>
                </li>
                <li class="sidebar-item" @click="scrollToSection('item5')">
                  <a>
                    <i class="iconfont icon-category icon-fw icon-lg"></i>
                    <span class="text-gray-800">AI视频工具</span>
                  </a>
                </li>

                <li class="sidebar-item" @click="scrollToSection('item6')">
                  <a>
                    <i class="iconfont icon-category icon-fw icon-lg"></i>
                    <span class="text-gray-800">AI编程工具</span>
                  </a>
                </li>
                <li class="sidebar-item" @click="scrollToSection('item7')">
                  <a>
                    <i class="iconfont icon-category icon-fw icon-lg"></i>
                    <span class="text-gray-800">AI对话聊天</span>
                  </a>
                </li>
                <li class="sidebar-item" @click="scrollToSection('item8')">
                  <a>
                    <i class="iconfont icon-category icon-fw icon-lg"></i>
                    <span class="text-gray-800">AI图片背景移除</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="main-content flex-fill w-[calc(100%-220px)]" ref="scrollRef">
      <div id="content" class="container container-fluid customize-width py-5">
        <div class="content">
          <div class="content-wrap">
            <div class="content-layout">
              <div class="d-flex flex-fill align-items-center mb-4" id="item1">
                <h4 class="text-gray text-lg m-0">
                  <i
                    class="site-tag iconfont icon-tag icon-lg mr-1"
                    id="term-9"
                  ></i>
                  AI设计工具
                </h4>
                <div class="flex-fill"></div>
              </div>
              <div class="row io-mx-n2">
                <div
                  class="url-card io-px-2 col-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.gaoding.com/ai"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="870"
                      data-url="https://www.gaoding.com/ai"
                      class="card no-c is-views mb-4 site-870"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.gaoding.com/ai"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/gaoding-design-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/gaoding-design-icon.png"
                            height="auto"
                            width="auto"
                            alt="稿定AI"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>稿定AI</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            一站式AI创意工具集合，AI绘图、场景生成，商品合成
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://js.design/ai/create"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="868"
                      data-url="https://js.design/ai/create"
                      class="card no-c is-views mb-4 site-868"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://js.design/ai/create"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/js-design-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/js-design-icon.png"
                            height="auto"
                            width="auto"
                            alt="即时AI"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>即时AI</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            即时设计推出的由文本描述生成可编辑的原型设计稿
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.fabrie.cn/ai/imagine"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="865"
                      data-url="https://www.fabrie.cn/ai/imagine"
                      class="card no-c is-views mb-4 site-865"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.fabrie.cn/ai/imagine"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/fabrie-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/fabrie-icon.png"
                            height="auto"
                            width="auto"
                            alt="Fabrie AI"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Fabrie AI</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            在线白板协作平台Fabrie推出的AI设计助手，支持多种渲染模式
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://designer.microsoft.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="861"
                      data-url="https://designer.microsoft.com"
                      class="card no-c is-views mb-4 site-861"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://designer.microsoft.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/microsoft-designer-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/microsoft-designer-icon.png"
                            height="auto"
                            width="auto"
                            alt="Microsoft Designer"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Microsoft Designer</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            微软推出的在线设计海报和宣传图工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.canva.com/magic-design/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="859"
                      data-url="https://www.canva.com/magic-design"
                      class="card no-c is-views mb-4 site-859"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.canva.com/magic-design/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/12809057176163e26fbf04c3.01801699.jpg"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/12809057176163e26fbf04c3.01801699.jpg"
                            height="auto"
                            width="auto"
                            alt="Magic Design"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Magic Design</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            在线设计工具Canva推出的AI设计工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.x-design.com/poster/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="857"
                      data-url="https://www.x-design.com/poster"
                      class="card no-c is-views mb-4 site-857"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.x-design.com/poster/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/meitu-ai-ppt-1.jpg"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/meitu-ai-ppt-1.jpg"
                            height="auto"
                            width="auto"
                            alt="美图设计室"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>美图设计室</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            美图推出的AI海报设计工具，一键生成海报宣传图
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://taishan.qq.com/brand/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="855"
                      data-url="https://taishan.qq.com/brand"
                      class="card no-c is-views mb-4 site-855"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://taishan.qq.com/brand/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/taishan-qq-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/taishan-qq-icon.png"
                            height="auto"
                            width="auto"
                            alt="智绘设计"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>智绘设计</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            腾讯推出的智能设计平台，让内容更精彩
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="javascript:"
                      rel="external nofollow noopener"
                      data-id="853"
                      data-url=""
                      class="card no-c mb-4 site-853"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="没有 url"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/aliyun-icon-1.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/aliyun-icon-1.png"
                            height="auto"
                            width="auto"
                            alt="阿里云智能logo设计"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>阿里云智能logo设计</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            阿里云推出的智能Logo设计
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://ailogo.qq.com/guide/brandname"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="851"
                      data-url="https://ailogo.qq.com/guide/brandname"
                      class="card no-c is-views mb-4 site-851"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://ailogo.qq.com/guide/brandname"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/ailogo-qq-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/ailogo-qq-icon.png"
                            height="auto"
                            width="auto"
                            alt="AIDesign"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>AIDesign</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            腾讯推出的免费AI Logo在线设计工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://looka.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="849"
                      data-url="https://looka.com"
                      class="card no-c is-views mb-4 site-849"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://looka.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/looka-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/looka-icon.png"
                            height="auto"
                            width="auto"
                            alt="Looka"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Looka</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI在线设计和生成logo
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://luban.aliyun.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="847"
                      data-url="https://luban.aliyun.com"
                      class="card no-c is-views mb-4 site-847"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://luban.aliyun.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/luban-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/luban-icon.png"
                            height="auto"
                            width="auto"
                            alt="鹿班"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>鹿班</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            阿里推出的智能设计商品图和海报的平台
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://ling.jd.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="845"
                      data-url="https://ling.jd.com"
                      class="card no-c is-views mb-4 site-845"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://ling.jd.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/ling-jd-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/ling-jd-icon.png"
                            height="auto"
                            width="auto"
                            alt="羚珑"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>羚珑</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            京东推出的商品图智能设计小工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://modao.cc/feature/ai.html"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="842"
                      data-url="https://modao.cc/feature/ai.html"
                      class="card no-c is-views mb-4 site-842"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://modao.cc/feature/ai.html"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/modao-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/modao-icon.png"
                            height="auto"
                            width="auto"
                            alt="墨刀AI"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>墨刀AI</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            墨刀推出的AI产品原型设计助手
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.recraft.ai/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="839"
                      data-url="https://www.recraft.ai"
                      class="card no-c is-views mb-4 site-839"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.recraft.ai/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/recraft-ai-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/recraft-ai-icon.png"
                            height="auto"
                            width="auto"
                            alt="Recraft AI"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Recraft AI</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            免费无限AI画板，生成高质量矢量艺术画、图标、3D图片和插画
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.framer.com/ai"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="836"
                      data-url="https://www.framer.com/ai"
                      class="card no-c is-views mb-4 site-836"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.framer.com/ai"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/framer-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/framer-icon.png"
                            height="auto"
                            width="auto"
                            alt="Framer AI"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Framer AI</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            Framer推出的AI网站自动设计、生成和上线
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://mastergo.com/upcoming-ai/apply"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="834"
                      data-url="https://mastergo.com/upcoming-ai/apply"
                      class="card no-c is-views mb-4 site-834"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://mastergo.com/upcoming-ai/apply"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/mastergo-ai-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/mastergo-ai-icon.png"
                            height="auto"
                            width="auto"
                            alt="MasterGo AI"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>MasterGo AI</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            国产产品设计工具MasterGo推出的智能UI设计助手
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://motiff.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="831"
                      data-url="https://motiff.com"
                      class="card no-c is-views mb-4 site-831"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://motiff.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/motiff-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/motiff-icon.png"
                            height="auto"
                            width="auto"
                            alt="Motiff"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Motiff</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            猿辅导旗下公司推出的AI设计工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://logolivery.ai/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="828"
                      data-url="https://logolivery.ai"
                      class="card no-c is-views mb-4 site-828"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://logolivery.ai/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/logoliveryai-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/logoliveryai-icon.png"
                            height="auto"
                            width="auto"
                            alt="LogoliveryAI"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>LogoliveryAI</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            免费的AI Logo生成器，提供SVG矢量格式
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.realibox.com/product/ai"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="825"
                      data-url="https://www.realibox.com/product/ai"
                      class="card no-c is-views mb-4 site-825"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.realibox.com/product/ai"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/realibox-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/realibox-icon.png"
                            height="auto"
                            width="auto"
                            alt="Realibox AI"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Realibox AI</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI免费将草图/模型生成3D渲染图
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://vectorizer.ai/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="823"
                      data-url="https://vectorizer.ai"
                      class="card no-c is-views mb-4 site-823"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://vectorizer.ai/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/vectorizer-ai-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/vectorizer-ai-icon.png"
                            height="auto"
                            width="auto"
                            alt="Vectorizer.AI"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Vectorizer.AI</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI一键将位图转换为矢量图片
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
              </div>
              <div class="d-flex flex-fill align-items-center mb-4" id="item2">
                <h4 class="text-gray text-lg m-0">
                  <i
                    class="site-tag iconfont icon-tag icon-lg mr-1"
                    id="term-20"
                  ></i>
                  AI图片插画生成
                </h4>
                <div class="flex-fill"></div>
              </div>
              <div class="row io-mx-n2">
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://aigc.wondershare.cn/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="571"
                      data-url="https://aigc.wondershare.cn"
                      class="card no-c is-views mb-4 site-571"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://aigc.wondershare.cn/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/aigc-wondershare-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/aigc-wondershare-icon.png"
                            height="auto"
                            width="auto"
                            alt="万兴爱画"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>万兴爱画</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            万兴科技推出的AI生成高品质艺术画工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.craiyon.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="569"
                      data-url="https://www.craiyon.com"
                      class="card no-c is-views mb-4 site-569"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.craiyon.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/craiyon-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/craiyon-icon.png"
                            height="auto"
                            width="auto"
                            alt="Craiyon"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Craiyon</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            免费在线文本到图像生成
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://wepik.com/ai-writer"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="567"
                      data-url="https://wepik.com/ai-writer"
                      class="card no-c is-views mb-4 site-567"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://wepik.com/ai-writer"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/wepik-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/wepik-icon.png"
                            height="auto"
                            width="auto"
                            alt="Wepik AI"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Wepik AI</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            Freepik推出的AI文本到图像的在线生成工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://rightbrain.art/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="565"
                      data-url="https://rightbrain.art"
                      class="card no-c is-views mb-4 site-565"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://rightbrain.art/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/rightbrain-ai-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/rightbrain-ai-icon.png"
                            height="auto"
                            width="auto"
                            alt="Vega AI"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Vega AI</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            在线免费AI插画创作平台，支持文生图，图生图，条件生图等多种绘画模式
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.tiamat.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="563"
                      data-url="https://www.tiamat.com"
                      class="card no-c is-views mb-4 site-563"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.tiamat.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/tiamat-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/tiamat-icon.png"
                            height="auto"
                            width="auto"
                            alt="Tiamat"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Tiamat</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            国内团队推出的AI艺术画生成工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.artbreeder.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="561"
                      data-url="https://www.artbreeder.com"
                      class="card no-c is-views mb-4 site-561"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.artbreeder.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/artbreeder-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/artbreeder-icon.png"
                            height="auto"
                            width="auto"
                            alt="Artbreeder"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Artbreeder</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            创建令人惊叹的插画和艺术
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://dreamlike.art/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="559"
                      data-url="https://dreamlike.art"
                      class="card no-c is-views mb-4 site-559"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://dreamlike.art/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/dreamlike-art-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/dreamlike-art-icon.png"
                            height="auto"
                            width="auto"
                            alt="dreamlike.art"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>dreamlike.art</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            免费在线插画生成工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://waifulabs.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="557"
                      data-url="https://waifulabs.com"
                      class="card no-c is-views mb-4 site-557"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://waifulabs.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/waifu-labs-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/waifu-labs-icon.png"
                            height="auto"
                            width="auto"
                            alt="Waifu Labs"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Waifu Labs</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            免费在线AI生成二次元动漫头像
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.bluewillow.ai/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="555"
                      data-url="https://www.bluewillow.ai"
                      class="card no-c is-views mb-4 site-555"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.bluewillow.ai/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/bluewillow-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/bluewillow-icon.png"
                            height="auto"
                            width="auto"
                            alt="BlueWillow"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>BlueWillow</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            免费的AI图像艺术画生成工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://588ku.com/ai/wuxianhua/Home"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="553"
                      data-url="https://588ku.com/ai/wuxianhua/Home"
                      class="card no-c is-views mb-4 site-553"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://588ku.com/ai/wuxianhua/Home"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/588ku-ai-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/588ku-ai-icon.png"
                            height="auto"
                            width="auto"
                            alt="无限画"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>无限画</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            千库网推出的AI图片插画生成工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://deepdreamgenerator.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="551"
                      data-url="https://deepdreamgenerator.com"
                      class="card no-c is-views mb-4 site-551"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://deepdreamgenerator.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/deep-dream-generator-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/deep-dream-generator-icon.png"
                            height="auto"
                            width="auto"
                            alt="Deep Dream Generator"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Deep Dream Generator</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI创建生成梦幻般的插画图片，刻画你的梦中场景
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://nijijourney.com/en/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="549"
                      data-url="https://nijijourney.com/en"
                      class="card no-c is-views mb-4 site-549"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://nijijourney.com/en/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/niji-journey-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/niji-journey-icon.png"
                            height="auto"
                            width="auto"
                            alt="niji・journey"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>niji・journey</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            魔法般的二次元绘画生成
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://creator.nightcafe.studio/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="547"
                      data-url="https://creator.nightcafe.studio"
                      class="card no-c is-views mb-4 site-547"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://creator.nightcafe.studio/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/nightcafe-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/nightcafe-icon.png"
                            height="auto"
                            width="auto"
                            alt="NightCafe"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>NightCafe</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI艺术插画在线生成
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://flagstudio.baai.ac.cn/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="545"
                      data-url="https://flagstudio.baai.ac.cn"
                      class="card no-c is-views mb-4 site-545"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://flagstudio.baai.ac.cn/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/flagai-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/flagai-icon.png"
                            height="auto"
                            width="auto"
                            alt="FlagStudio"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>FlagStudio</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            智源研究院推出的AI文本图像绘画生成工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://stockimg.ai/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="542"
                      data-url="https://stockimg.ai"
                      class="card no-c is-views mb-4 site-542"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://stockimg.ai/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/skybox-ai-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/skybox-ai-icon.png"
                            height="auto"
                            width="auto"
                            alt="Skybox AI"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Skybox AI</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI生成和合成360°全景图像插画
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://sky-paint.singularity-ai.com/index.html#/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="539"
                      data-url="https://sky-paint.singularity-ai.com/index.html#"
                      class="card no-c is-views mb-4 site-539"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://sky-paint.singularity-ai.com/index.html#/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/skypaint-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/skypaint-icon.png"
                            height="auto"
                            width="auto"
                            alt="天工巧绘SkyPaint"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>天工巧绘SkyPaint</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            免费的AI插画绘制工具，由昆仑万维与奇点智源合作推出
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.midjourney.com/home/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="537"
                      data-url="https://www.midjourney.com/home"
                      class="card no-c is-views mb-4 site-537"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.midjourney.com/home/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/midjourney-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/midjourney-icon.png"
                            height="auto"
                            width="auto"
                            alt="Midjourney"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Midjourney</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI图像和插画生成工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://stability.ai/stablediffusion"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="535"
                      data-url="https://stability.ai/stablediffusion"
                      class="card no-c is-views mb-4 site-535"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://stability.ai/stablediffusion"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/stability-ai-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/stability-ai-icon.png"
                            height="auto"
                            width="auto"
                            alt="Stable Diffusion"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Stable Diffusion</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            StabilityAI推出的文本到图像生成AI
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://cn.bing.com/create"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="532"
                      data-url="https://cn.bing.com/create"
                      class="card no-c is-views mb-4 site-532"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://cn.bing.com/create"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/new-bing-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/new-bing-icon.png"
                            height="auto"
                            width="auto"
                            alt="Bing Image Creator"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Bing Image Creator</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            微软必应推出的基于DALL·E的AI图像生成工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://yige.baidu.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="518"
                      data-url="https://yige.baidu.com"
                      class="card no-c is-views mb-4 site-518"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://yige.baidu.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/paddlepaddle-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/paddlepaddle-icon.png"
                            height="auto"
                            width="auto"
                            alt="文心一格"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>文心一格</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI艺术和创意辅助平台
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
              </div>
              <div class="d-flex flex-fill align-items-center mb-4" id="item3">
                <h4 class="text-gray text-lg m-0">
                  <i
                    class="site-tag iconfont icon-tag icon-lg mr-1"
                    id="term-19"
                  ></i>
                  常用AI图像工具
                </h4>
                <div class="flex-fill"></div>
              </div>
              <div class="row io-mx-n2">
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.midjourney.com/home/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="537"
                      data-url="https://www.midjourney.com/home"
                      class="card no-c is-views mb-4 site-537"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.midjourney.com/home/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/midjourney-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/midjourney-icon.png"
                            height="auto"
                            width="auto"
                            alt="Midjourney"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Midjourney</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI图像和插画生成工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://stability.ai/stablediffusion"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="535"
                      data-url="https://stability.ai/stablediffusion"
                      class="card no-c is-views mb-4 site-535"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://stability.ai/stablediffusion"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/stability-ai-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/stability-ai-icon.png"
                            height="auto"
                            width="auto"
                            alt="Stable Diffusion"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Stable Diffusion</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            StabilityAI推出的文本到图像生成AI
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://cn.bing.com/create"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="532"
                      data-url="https://cn.bing.com/create"
                      class="card no-c is-views mb-4 site-532"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://cn.bing.com/create"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/new-bing-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/new-bing-icon.png"
                            height="auto"
                            width="auto"
                            alt="Bing Image Creator"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Bing Image Creator</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            微软必应推出的基于DALL·E的AI图像生成工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.logosc.cn/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="529"
                      data-url="https://www.logosc.cn"
                      class="card no-c is-views mb-4 site-529"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.logosc.cn/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/logosc-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/logosc-icon.png"
                            height="auto"
                            width="auto"
                            alt="标小智Logo生成"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>标小智Logo生成</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            人工智能AI生成Logo设计工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.upscayl.org/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="527"
                      data-url="https://www.upscayl.org"
                      class="card no-c is-views mb-4 site-527"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.upscayl.org/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/upscayl-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/upscayl-icon.png"
                            height="auto"
                            width="auto"
                            alt="Upscayl"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Upscayl</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            免费开源的AI图片无损放大工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://ribbet.ai/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="525"
                      data-url="https://ribbet.ai"
                      class="card no-c is-views mb-4 site-525"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://ribbet.ai/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/ribbet-ai-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/ribbet-ai-icon.png"
                            height="auto"
                            width="auto"
                            alt="Ribbet.ai"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Ribbet.ai</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI图片处理工具箱
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.remove.bg/zh"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="523"
                      data-url="https://www.remove.bg/zh"
                      class="card no-c is-views mb-4 site-523"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.remove.bg/zh"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/remove-bg-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/remove-bg-icon.png"
                            height="auto"
                            width="auto"
                            alt="remove.bg"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>remove.bg</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            强大的AI背景移除工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://arc.tencent.com/zh/ai-demos/faceRestoration"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="521"
                      data-url="https://arc.tencent.com/zh/ai-demos/faceRestoration"
                      class="card no-c is-views mb-4 site-521"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://arc.tencent.com/zh/ai-demos/faceRestoration"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/tencent-arc-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/tencent-arc-icon.png"
                            height="auto"
                            width="auto"
                            alt="ARC"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>ARC</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            腾讯旗下ARC实验室推出的AI图片处理工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://yige.baidu.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="518"
                      data-url="https://yige.baidu.com"
                      class="card no-c is-views mb-4 site-518"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://yige.baidu.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/paddlepaddle-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/paddlepaddle-icon.png"
                            height="auto"
                            width="auto"
                            alt="文心一格"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>文心一格</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI艺术和创意辅助平台
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://aiart.chuangkit.com/landingpage"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="516"
                      data-url="https://aiart.chuangkit.com/landingpage"
                      class="card no-c is-views mb-4 site-516"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://aiart.chuangkit.com/landingpage"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/chuangkit-aiart-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/chuangkit-aiart-icon.png"
                            height="auto"
                            width="auto"
                            alt="创客贴AI画匠"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>创客贴AI画匠</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            创客贴推出的AI艺术画生成工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.printidea.art/?utm_source=ai-bot.cn"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="513"
                      data-url="https://www.printidea.art/?utm_source=ai-bot.cn"
                      class="card no-c is-views mb-4 site-513"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.printidea.art/?utm_source=ai-bot.cn"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/printidea-art-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/printidea-art-icon.png"
                            height="auto"
                            width="auto"
                            alt="造梦日记"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>造梦日记</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI一下，妙笔生画
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://account.meitu.com/#!/login/sms"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="510"
                      data-url="https://account.meitu.com/#!/login/sms"
                      class="card no-c is-views mb-4 site-510"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://account.meitu.com/#!/login/sms"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/meitu-aigc-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/meitu-aigc-icon.png"
                            height="auto"
                            width="auto"
                            alt="美图AI文生图"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>美图AI文生图</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            美图推出的AI文本生成图片的工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://ai.sohu.com/search?_trans_=000019_aidhlltj"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="507"
                      data-url="https://ai.sohu.com/search?_trans_=000019_aidhlltj"
                      class="card no-c is-views mb-4 site-507"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://ai.sohu.com/search?_trans_=000019_aidhlltj"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/ai-sohu-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/ai-sohu-icon.png"
                            height="auto"
                            width="auto"
                            alt="简单AI"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>简单AI</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            搜狐最新推出的AI图片生成平台
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.whee.com/?utm_source=ai-bot.cn"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="504"
                      data-url="https://www.whee.com/?utm_source=ai-bot.cn"
                      class="card no-c is-views mb-4 site-504"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.whee.com/?utm_source=ai-bot.cn"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/whee-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/whee-icon.png"
                            height="auto"
                            width="auto"
                            alt="WHEE"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>WHEE</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            美图最新推出的AI图片和绘画创作生成平台
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://d.design/ai?utm_source=ai-bot.cn"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="501"
                      data-url="https://d.design/ai?utm_source=ai-bot.cn"
                      class="card no-c is-views mb-4 site-501"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://d.design/ai?utm_source=ai-bot.cn"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/d-design-ai-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/d-design-ai-icon.png"
                            height="auto"
                            width="auto"
                            alt="堆友AI反应堆"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>堆友AI反应堆</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            阿里旗下堆友推出的多风格AI绘画生成器
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://ke.study.163.com/artWorks/painting?utm_source=ai-bot.cn"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="498"
                      data-url="https://ke.study.163.com/artWorks/painting?utm_source=ai-bot.cn"
                      class="card no-c is-views mb-4 site-498"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://ke.study.163.com/artWorks/painting?utm_source=ai-bot.cn"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/sd-163-study-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/sd-163-study-icon.png"
                            height="auto"
                            width="auto"
                            alt="网易AI创意工坊"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>网易AI创意工坊</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            网易云课堂推出的AI作画平台，在线使用Stable
                            Diffusion出图
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://wanxiang.aliyun.com/?utm_source=ai-bot.cn"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="494"
                      data-url="https://wanxiang.aliyun.com/?utm_source=ai-bot.cn"
                      class="card no-c is-views mb-4 site-494"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://wanxiang.aliyun.com/?utm_source=ai-bot.cn"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/tongyi-aliyun-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/tongyi-aliyun-icon.png"
                            height="auto"
                            width="auto"
                            alt="通义万相"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>通义万相</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            阿里最新推出的AI绘画创作模型
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://6pen.art/?utm_source=ai-bot.cn"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="492"
                      data-url="https://6pen.art/?utm_source=ai-bot.cn"
                      class="card no-c is-views mb-4 site-492"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://6pen.art/?utm_source=ai-bot.cn"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/6pen-art-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/6pen-art-icon.png"
                            height="auto"
                            width="auto"
                            alt="6pen Art"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>6pen Art</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            面包多团队推出的从文本描述生成绘画艺术作品
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.adobe.com/sensei/generative-ai/firefly.html"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="260"
                      data-url="https://www.adobe.com/sensei/generative-ai/firefly.html"
                      class="card no-c is-views mb-4 site-260"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.adobe.com/sensei/generative-ai/firefly.html"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/adobe-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/adobe-icon.png"
                            height="auto"
                            width="auto"
                            alt="Adobe Firefly"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Adobe Firefly</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            Adobe最新推出的AI图片生成工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://creator.nolibox.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="257"
                      data-url="https://creator.nolibox.com"
                      class="card no-c is-views mb-4 site-257"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://creator.nolibox.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/creator-nolibox-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/creator-nolibox-icon.png"
                            height="auto"
                            width="auto"
                            alt="画宇宙"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>画宇宙</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            人工智能AI作画网站
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
              </div>
              <div class="d-flex flex-fill align-items-center mb-4" id="item4">
                <h4 class="text-gray text-lg m-0">
                  <i
                    class="site-tag iconfont icon-tag icon-lg mr-1"
                    id="term-11"
                  ></i>
                  AI音频工具
                </h4>
                <div class="flex-fill"></div>
              </div>
              <div class="row io-mx-n2">
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://tianyin.music.163.com/#/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="1014"
                      data-url="https://tianyin.music.163.com/#"
                      class="card no-c is-views mb-4 site-1014"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://tianyin.music.163.com/#/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/tianyin-163-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/tianyin-163-icon.png"
                            height="auto"
                            width="auto"
                            alt="网易天音"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>网易天音</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            网易推出的一站式AI音乐创作工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://y.qq.com/tme_studio/index.html#/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="1012"
                      data-url="https://y.qq.com/tme_studio/index.html#"
                      class="card no-c is-views mb-4 site-1012"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://y.qq.com/tme_studio/index.html#/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/tme-studio-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/tme-studio-icon.png"
                            height="auto"
                            width="auto"
                            alt="TME Studio"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>TME Studio</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            腾讯音乐推出的智能音乐创作助手
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.riffusion.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="1010"
                      data-url="https://www.riffusion.com"
                      class="card no-c is-views mb-4 site-1010"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.riffusion.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/riffusion-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/riffusion-icon.png"
                            height="auto"
                            width="auto"
                            alt="Riffusion"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Riffusion</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI生成不同风格的音乐，免费开源
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://peiyin.xunfei.cn/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="1008"
                      data-url="https://peiyin.xunfei.cn"
                      class="card no-c is-views mb-4 site-1008"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://peiyin.xunfei.cn/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/peyin-xunfei-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/peyin-xunfei-icon.png"
                            height="auto"
                            width="auto"
                            alt="讯飞智作"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>讯飞智作</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            科大讯飞推出的AI转语音和配音工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.uberduck.ai/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="1006"
                      data-url="https://www.uberduck.ai"
                      class="card no-c is-views mb-4 site-1006"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.uberduck.ai/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/uberduck-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/uberduck-icon.png"
                            height="auto"
                            width="auto"
                            alt="Uberduck"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Uberduck</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            开源的AI语音生成社区，5000多种不同的声音
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://podcast.adobe.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="1004"
                      data-url="https://podcast.adobe.com"
                      class="card no-c is-views mb-4 site-1004"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://podcast.adobe.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/adobe-podcast-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/adobe-podcast-icon.png"
                            height="auto"
                            width="auto"
                            alt="Adobe Podcast"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Adobe Podcast</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            Adobe推出的在线AI音频录制和编辑工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://elevenlabs.io/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="1000"
                      data-url="https://elevenlabs.io"
                      class="card no-c is-views mb-4 site-1000"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://elevenlabs.io/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/elevenlabs-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/elevenlabs-icon.png"
                            height="auto"
                            width="auto"
                            alt="ElevenLabs"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>ElevenLabs</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI文本转语音，支持包含中文在内的28种语言
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://xstudio.music.163.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="997"
                      data-url="https://xstudio.music.163.com"
                      class="card no-c is-views mb-4 site-997"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://xstudio.music.163.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/xstudio-music-163-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/xstudio-music-163-icon.png"
                            height="auto"
                            width="auto"
                            alt="网易云音乐·X Studio"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>网易云音乐·X Studio</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            网易云音乐与小冰智能联合推出的免费AI歌手音乐创作软件
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://ace-studio.timedomain.cn/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="995"
                      data-url="https://ace-studio.timedomain.cn"
                      class="card no-c is-views mb-4 site-995"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://ace-studio.timedomain.cn/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/ace-studio-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/ace-studio-icon.png"
                            height="auto"
                            width="auto"
                            alt="ACE Studio"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>ACE Studio</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI歌声合成工具，输入歌词与旋律即可生成宛如真人的歌声
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.resemble.ai/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="993"
                      data-url="https://www.resemble.ai"
                      class="card no-c is-views mb-4 site-993"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.resemble.ai/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/resemble.ai-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/resemble.ai-icon.png"
                            height="auto"
                            width="auto"
                            alt="Resemble.ai"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Resemble.ai</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI人声生成工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.ibm.com/products/text-to-speech"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="991"
                      data-url="https://www.ibm.com/products/text-to-speech"
                      class="card no-c is-views mb-4 site-991"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.ibm.com/products/text-to-speech"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/ibm-watson-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/ibm-watson-icon.png"
                            height="auto"
                            width="auto"
                            alt="IBM Watson文字转语音"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>IBM Watson文字转语音</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            IBM Watson文字转语音
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://fakeyou.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="989"
                      data-url="https://fakeyou.com"
                      class="card no-c is-views mb-4 site-989"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://fakeyou.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/fakeyou-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/fakeyou-icon.png"
                            height="auto"
                            width="auto"
                            alt="FakeYou"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>FakeYou</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            Deep Fake文本转语音
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.moyin.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="987"
                      data-url="https://www.moyin.com"
                      class="card no-c is-views mb-4 site-987"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.moyin.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/moyin-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/moyin-icon.png"
                            height="auto"
                            width="auto"
                            alt="魔音工坊"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>魔音工坊</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            短视频/有声书AI配音平台，由出门问问推出
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://bgmcat.com/home"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="985"
                      data-url="https://bgmcat.com/home"
                      class="card no-c is-views mb-4 site-985"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://bgmcat.com/home"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/bgmcat-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/bgmcat-icon.png"
                            height="auto"
                            width="auto"
                            alt="BGM猫"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>BGM猫</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            灵动音科技推出的AI智能生成BGM音乐
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://yueyin.zhipianbang.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="983"
                      data-url="https://yueyin.zhipianbang.com"
                      class="card no-c is-views mb-4 site-983"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://yueyin.zhipianbang.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/yueyin-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/yueyin-icon.png"
                            height="auto"
                            width="auto"
                            alt="悦音配音"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>悦音配音</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI智能在线配音语音合成工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://mubert.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="981"
                      data-url="https://mubert.com"
                      class="card no-c is-views mb-4 site-981"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://mubert.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/mubert-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/mubert-icon.png"
                            height="auto"
                            width="auto"
                            alt="Mubert"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Mubert</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI BGM背景音乐生成工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.beatoven.ai/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="979"
                      data-url="https://www.beatoven.ai"
                      class="card no-c is-views mb-4 site-979"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.beatoven.ai/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/beatoven-ai-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/beatoven-ai-icon.png"
                            height="auto"
                            width="auto"
                            alt="Beatoven.ai"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Beatoven.ai</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            免版税AI音乐创建平台
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://beatbot.fm/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="977"
                      data-url="https://beatbot.fm"
                      class="card no-c is-views mb-4 site-977"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://beatbot.fm/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/beatbot-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/beatbot-icon.png"
                            height="auto"
                            width="auto"
                            alt="BeatBot"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>BeatBot</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            输入文本提示快速生成歌曲和音乐
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://audo.ai/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="975"
                      data-url="https://audo.ai"
                      class="card no-c is-views mb-4 site-975"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://audo.ai/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/audo-studio-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/audo-studio-icon.png"
                            height="auto"
                            width="auto"
                            alt="Audo Studio"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Audo Studio</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI音频清洗工具（噪音消除、声音平衡、音量调节）
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.naturalreaders.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="973"
                      data-url="https://www.naturalreaders.com"
                      class="card no-c is-views mb-4 site-973"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.naturalreaders.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/naturalreader-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/naturalreader-icon.png"
                            height="auto"
                            width="auto"
                            alt="NaturalReader"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>NaturalReader</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI文本转语音工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
              </div>
              <div class="d-flex flex-fill align-items-center mb-4" id="item5">
                <h4 class="text-gray text-lg m-0">
                  <i
                    class="site-tag iconfont icon-tag icon-lg mr-1"
                    id="term-7"
                  ></i>
                  AI视频工具
                </h4>
                <div class="flex-fill"></div>
              </div>
              <div class="row io-mx-n2">
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://aigc.yizhentv.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="713"
                      data-url="https://aigc.yizhentv.com"
                      class="card no-c is-views mb-4 site-713"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://aigc.yizhentv.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/aigc-yizhentv-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/aigc-yizhentv-icon.png"
                            height="auto"
                            width="auto"
                            alt="一帧秒创"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>一帧秒创</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            简单好用的AI智能视频创作平台
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://runwayml.com/green-screen/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="710"
                      data-url="https://runwayml.com/green-screen"
                      class="card no-c is-views mb-4 site-710"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://runwayml.com/green-screen/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/runwayml-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/runwayml-icon.png"
                            height="auto"
                            width="auto"
                            alt="Runway"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Runway</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            强大的AI视频制作工具，绿幕抠像、视频合成等
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.d-id.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="708"
                      data-url="https://www.d-id.com"
                      class="card no-c is-views mb-4 site-708"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.d-id.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/d-id-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/d-id-icon.png"
                            height="auto"
                            width="auto"
                            alt="D-ID"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>D-ID</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI真人口播视频生成工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://zenvideo.qq.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="706"
                      data-url="https://zenvideo.qq.com"
                      class="card no-c is-views mb-4 site-706"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://zenvideo.qq.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/zenvideo-qq-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/zenvideo-qq-icon.png"
                            height="auto"
                            width="auto"
                            alt="腾讯智影"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>腾讯智影</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            腾讯推出的在线智能视频创作平台
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.kuaijianji.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="703"
                      data-url="https://www.kuaijianji.com"
                      class="card no-c is-views mb-4 site-703"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.kuaijianji.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/kuaijianji-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/kuaijianji-icon.png"
                            height="auto"
                            width="auto"
                            alt="快剪辑"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>快剪辑</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            360旗下的AI视频剪辑工具，AI成片、AI数字人、智能添加字幕、去水印等
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://wonderdynamics.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="699"
                      data-url="https://wonderdynamics.com"
                      class="card no-c is-views mb-4 site-699"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://wonderdynamics.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/wonder-dynamics-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/wonder-dynamics-icon.png"
                            height="auto"
                            width="auto"
                            alt="Wonder Studio"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Wonder Studio</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI自动为CG角色制作动画、打光并将其合成到真人场景中
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://app.artflow.ai/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="697"
                      data-url="https://app.artflow.ai"
                      class="card no-c is-views mb-4 site-697"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://app.artflow.ai/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/artflow-ai-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/artflow-ai-icon.png"
                            height="auto"
                            width="auto"
                            alt="Artflow"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Artflow</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI创建生成视频动画
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.unscreen.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="695"
                      data-url="https://www.unscreen.com"
                      class="card no-c is-views mb-4 site-695"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.unscreen.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/unscreen-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/unscreen-icon.png"
                            height="auto"
                            width="auto"
                            alt="Unscreen"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Unscreen</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI智能视频背景移除工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://ebsynth.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="693"
                      data-url="https://ebsynth.com"
                      class="card no-c is-views mb-4 site-693"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://ebsynth.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/ebsynth-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/ebsynth-icon.png"
                            height="auto"
                            width="auto"
                            alt="EbSynth"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>EbSynth</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI将真人视频转化为油画风动画
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://kaiber.ai/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="691"
                      data-url="https://kaiber.ai"
                      class="card no-c is-views mb-4 site-691"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://kaiber.ai/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/kaiber-ai-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/kaiber-ai-icon.png"
                            height="auto"
                            width="auto"
                            alt="Kaiber"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Kaiber</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            图片文字转视频的AI引擎
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://dreamfaceapp.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="689"
                      data-url="https://dreamfaceapp.com"
                      class="card no-c is-views mb-4 site-689"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://dreamfaceapp.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/dreamface-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/dreamface-icon.png"
                            height="auto"
                            width="auto"
                            alt="DreamFace"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>DreamFace</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            让图片动起来的AI工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://fliki.ai/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="687"
                      data-url="https://fliki.ai"
                      class="card no-c is-views mb-4 site-687"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://fliki.ai/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/fliki-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/fliki-icon.png"
                            height="auto"
                            width="auto"
                            alt="Fliki"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Fliki</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI文字转视频并配音
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.deepbrain.io/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="685"
                      data-url="https://www.deepbrain.io"
                      class="card no-c is-views mb-4 site-685"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.deepbrain.io/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/deepbrain-ai-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/deepbrain-ai-icon.png"
                            height="auto"
                            width="auto"
                            alt="DeepBrain"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>DeepBrain</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI口播视频生成工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.synthesia.io/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="683"
                      data-url="https://www.synthesia.io"
                      class="card no-c is-views mb-4 site-683"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.synthesia.io/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/synthesia-ai-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/synthesia-ai-icon.png"
                            height="auto"
                            width="auto"
                            alt="Synthesia"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Synthesia</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI视频生成平台
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://lumen5.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="681"
                      data-url="https://lumen5.com"
                      class="card no-c is-views mb-4 site-681"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://lumen5.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/lumen5-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/lumen5-icon.png"
                            height="auto"
                            width="auto"
                            alt="Lumen5"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Lumen5</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI将博客文章转换成视频
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.rephrase.ai/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="679"
                      data-url="https://www.rephrase.ai"
                      class="card no-c is-views mb-4 site-679"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.rephrase.ai/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/rephrase-ai-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/rephrase-ai-icon.png"
                            height="auto"
                            width="auto"
                            alt="Rephrase.ai"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Rephrase.ai</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI文字到视频生成
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.laihua.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="677"
                      data-url="https://www.laihua.com"
                      class="card no-c is-views mb-4 site-677"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.laihua.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/laihua-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/laihua-icon.png"
                            height="auto"
                            width="auto"
                            alt="来画"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>来画</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            动画和数字人智能生成平台
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://virbo.wondershare.cn/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="675"
                      data-url="https://virbo.wondershare.cn"
                      class="card no-c is-views mb-4 site-675"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://virbo.wondershare.cn/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/virbo-wondershare-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/virbo-wondershare-icon.png"
                            height="auto"
                            width="auto"
                            alt="万兴播爆"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>万兴播爆</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            万兴科技推出的AI数字人口播视频营销工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://weta365.com/conduct"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="673"
                      data-url="https://weta365.com/conduct"
                      class="card no-c is-views mb-4 site-673"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://weta365.com/conduct"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/weta365-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/weta365-icon.png"
                            height="auto"
                            width="auto"
                            alt="奇妙元"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>奇妙元</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI数字人视频生成平台，由出门问问推出
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.heygen.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="671"
                      data-url="https://www.heygen.com"
                      class="card no-c is-views mb-4 site-671"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.heygen.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/heygen-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/heygen-icon.png"
                            height="auto"
                            width="auto"
                            alt="HeyGen"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>HeyGen</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AIGC 视频创建平台，生成吸引人的商业视频
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
              </div>

              <div class="d-flex flex-fill align-items-center mb-4" id="item6">
                <h4 class="text-gray text-lg m-0">
                  <i
                    class="site-tag iconfont icon-tag icon-lg mr-1"
                    id="term-10"
                  ></i>
                  AI编程工具
                </h4>
                <div class="flex-fill"></div>
              </div>
              <div class="row io-mx-n2">
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://github.com/features/copilot"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="939"
                      data-url="https://github.com/features/copilot"
                      class="card no-c is-views mb-4 site-939"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://github.com/features/copilot"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/github-copilot-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/github-copilot-icon.png"
                            height="auto"
                            width="auto"
                            alt="GitHub Copilot"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>GitHub Copilot</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            GitHub AI编程工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://aws.amazon.com/cn/codewhisperer/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="937"
                      data-url="https://aws.amazon.com/cn/codewhisperer"
                      class="card no-c is-views mb-4 site-937"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://aws.amazon.com/cn/codewhisperer/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/codewhisperer-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/codewhisperer-icon.png"
                            height="auto"
                            width="auto"
                            alt="CodeWhisperer"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>CodeWhisperer</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            亚马逊最新发布的免费AI编程助手
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://about.sourcegraph.com/cody"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="935"
                      data-url="https://about.sourcegraph.com/cody"
                      class="card no-c is-views mb-4 site-935"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://about.sourcegraph.com/cody"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/sourcegraph-cody-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/sourcegraph-cody-icon.png"
                            height="auto"
                            width="auto"
                            alt="Cody"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Cody</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            Sourcegraph推出的免费AI编程工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.useblackbox.io/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="933"
                      data-url="https://www.useblackbox.io"
                      class="card no-c is-views mb-4 site-933"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.useblackbox.io/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/blackbox-ai-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/blackbox-ai-icon.png"
                            height="auto"
                            width="auto"
                            alt="BLACKBOX AI"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>BLACKBOX AI</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            黑箱AI编程助理，快速代码生成
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://codeium.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="931"
                      data-url="https://codeium.com"
                      class="card no-c is-views mb-4 site-931"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://codeium.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/codeium-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/codeium-icon.png"
                            height="auto"
                            width="auto"
                            alt="Codeium"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Codeium</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI代码生成和补全
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://sketch2code.azurewebsites.net/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="928"
                      data-url="https://sketch2code.azurewebsites.net"
                      class="card no-c is-views mb-4 site-928"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://sketch2code.azurewebsites.net/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/sketch2code-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/sketch2code-icon.png"
                            height="auto"
                            width="auto"
                            alt="Sketch2Code"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Sketch2Code</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            微软AI Lab推出的将手绘草图转换成HTML代码工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.codium.ai/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="926"
                      data-url="https://www.codium.ai"
                      class="card no-c is-views mb-4 site-926"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.codium.ai/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/codiumai-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/codiumai-icon.png"
                            height="auto"
                            width="auto"
                            alt="CodiumAI"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>CodiumAI</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI代码测试工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.cursor.so/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="924"
                      data-url="https://www.cursor.so"
                      class="card no-c is-views mb-4 site-924"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.cursor.so/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/cursor-so-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/cursor-so-icon.png"
                            height="auto"
                            width="auto"
                            alt="Cursor"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Cursor</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI编程和软件开发
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://iflycode.xfyun.cn/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="922"
                      data-url="https://iflycode.xfyun.cn"
                      class="card no-c is-views mb-4 site-922"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://iflycode.xfyun.cn/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/iflycode-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/iflycode-icon.png"
                            height="auto"
                            width="auto"
                            alt="iFlyCode"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>iFlyCode</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            科大讯飞推出的智能编程助手
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://comate.baidu.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="920"
                      data-url="https://comate.baidu.com"
                      class="card no-c is-views mb-4 site-920"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://comate.baidu.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/baidu-comate-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/baidu-comate-icon.png"
                            height="auto"
                            width="auto"
                            alt="Comate"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Comate</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            百度推出的AI编程助手，基于文心大模型
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.huaweicloud.com/lab/paas/codeartssnap.html"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="918"
                      data-url="https://www.huaweicloud.com/lab/paas/codeartssnap.html"
                      class="card no-c is-views mb-4 site-918"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.huaweicloud.com/lab/paas/codeartssnap.html"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/codearts-snap-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/codearts-snap-icon.png"
                            height="auto"
                            width="auto"
                            alt="CodeArts Snap"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>CodeArts Snap</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            华为云推出的智能编程助手
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.askcodi.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="915"
                      data-url="https://www.askcodi.com"
                      class="card no-c is-views mb-4 site-915"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.askcodi.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/askcodi-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/askcodi-icon.png"
                            height="auto"
                            width="auto"
                            alt="AskCodi"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>AskCodi</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            你的个人AI编程助手
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://codegeex.cn/zh-CN"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="913"
                      data-url="https://codegeex.cn/zh-CN"
                      class="card no-c is-views mb-4 site-913"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://codegeex.cn/zh-CN"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/codegeex-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/codegeex-icon.png"
                            height="auto"
                            width="auto"
                            alt="CodeGeex"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>CodeGeex</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            国内团队开发的免费AI编程助手
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://codesandbox.io/blog/meet-boxy-ai-coding-assistant"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="911"
                      data-url="https://codesandbox.io/blog/meet-boxy-ai-coding-assistant"
                      class="card no-c is-views mb-4 site-911"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://codesandbox.io/blog/meet-boxy-ai-coding-assistant"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/codesandbox-boxy-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/codesandbox-boxy-icon.png"
                            height="auto"
                            width="auto"
                            alt="Boxy"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Boxy</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            CodeSandbox推出的AI编程助手
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.quest.ai/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="907"
                      data-url="https://www.quest.ai"
                      class="card no-c is-views mb-4 site-907"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.quest.ai/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/quest-ai-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/quest-ai-icon.png"
                            height="auto"
                            width="auto"
                            alt="Quest AI"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Quest AI</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI将设计稿生成React代码，支持JavaScript和TypeScript
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://sky-code.singularity-ai.com/index.html#/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="905"
                      data-url="https://sky-code.singularity-ai.com/index.html#"
                      class="card no-c is-views mb-4 site-905"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://sky-code.singularity-ai.com/index.html#/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/skycode-icon-1.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/skycode-icon-1.png"
                            height="auto"
                            width="auto"
                            alt="天工智码Skycode"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>天工智码Skycode</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI智能编程助手，轻松生成各种代码
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://jam.dev/jamgpt"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="903"
                      data-url="https://jam.dev/jamgpt"
                      class="card no-c is-views mb-4 site-903"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://jam.dev/jamgpt"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/jamgpt-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/jamgpt-icon.png"
                            height="auto"
                            width="auto"
                            alt="JamGPT"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>JamGPT</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI Debug调试助手
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.aixcoder.com/#/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="901"
                      data-url="https://www.aixcoder.com/#"
                      class="card no-c is-views mb-4 site-901"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.aixcoder.com/#/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/aixcoder-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/aixcoder-icon.png"
                            height="auto"
                            width="auto"
                            alt="aiXcoder"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>aiXcoder</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            自然语言到代码的方法级代码生成，以及多行智能代码补全
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.airops.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="899"
                      data-url="https://www.airops.com"
                      class="card no-c is-views mb-4 site-899"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.airops.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/airops-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/airops-icon.png"
                            height="auto"
                            width="auto"
                            alt="AirOps"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>AirOps</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI SQL语句生成和修改
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.imgcook.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="897"
                      data-url="https://www.imgcook.com"
                      class="card no-c is-views mb-4 site-897"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.imgcook.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/imgcook-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/imgcook-icon.png"
                            height="auto"
                            width="auto"
                            alt="Imgcook"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Imgcook</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            阿里推出的免费设计稿智能生成前端代码
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
              </div>
              <div class="d-flex flex-fill align-items-center mb-4" id="item7">
                <h4 class="text-gray text-lg m-0">
                  <i
                    class="site-tag iconfont icon-tag icon-lg mr-1"
                    id="term-12"
                  ></i>
                  AI对话聊天
                </h4>
                <div class="flex-fill"></div>
              </div>
              <div class="row io-mx-n2">
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="http://ai.thinkgs.cn/sites/1255.html"
                      target="_blank"
                      rel=" noopener"
                      data-id="1255"
                      data-url="http://ai.thinkgs.cn/sites/1255.html"
                      class="card no-c is-views mb-4 site-1255"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="http://ai.thinkgs.cn/sites/1255.html"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/4f691-luca-beta.modelbest.cn.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/4f691-luca-beta.modelbest.cn.png"
                            height="auto"
                            width="auto"
                            alt="Luca面壁露卡"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Luca面壁露卡</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            面壁智能推出的千亿多模态大模型免费智能对话助手
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://cn.bing.com/search?q=ChatGPT&amp;ensearch=1"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="1077"
                      data-url="https://cn.bing.com/search?q=ChatGPT&amp;ensearch=1"
                      class="card no-c is-views mb-4 site-1077"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://cn.bing.com/search?q=ChatGPT&amp;ensearch=1"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/chatgpt-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/chatgpt-icon.png"
                            height="auto"
                            width="auto"
                            alt="ChatGPT"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>ChatGPT</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            OpenAI旗下AI对话工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="http://ai.thinkgs.cn/sites/1075.html"
                      target="_blank"
                      rel=" noopener"
                      data-id="1075"
                      data-url="http://ai.thinkgs.cn/sites/1075.html"
                      class="card no-c is-views mb-4 site-1075"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="http://ai.thinkgs.cn/sites/1075.html"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/new-bing-icon-1.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/new-bing-icon-1.png"
                            height="auto"
                            width="auto"
                            alt="Bing新必应"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Bing新必应</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            微软推出的新版结合了ChatGPT功能的必应
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://workspace.dingtalk.com/welcome"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="1072"
                      data-url="https://workspace.dingtalk.com/welcome"
                      class="card no-c is-views mb-4 site-1072"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://workspace.dingtalk.com/welcome"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/dingtalk-personal-ai.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/dingtalk-personal-ai.png"
                            height="auto"
                            width="auto"
                            alt="钉钉·个人版"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>钉钉·个人版</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            钉钉推出的个人版办公应用程序，内置AI智能助手，可进行AI创作、AI对话、AI绘画
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://yiyan.baidu.com/welcome"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="1070"
                      data-url="https://yiyan.baidu.com/welcome"
                      class="card no-c is-views mb-4 site-1070"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://yiyan.baidu.com/welcome"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/baidu-yiyan-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/baidu-yiyan-icon.png"
                            height="auto"
                            width="auto"
                            alt="文心一言"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>文心一言</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            百度推出的基于文心大模型的AI对话互动工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://cn.bing.com/search?q=Google%20Bard&amp;ensearch=1"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="1068"
                      data-url="https://cn.bing.com/search?q=Google%20Bard&amp;ensearch=1"
                      class="card no-c is-views mb-4 site-1068"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://cn.bing.com/search?q=Google%20Bard&amp;ensearch=1"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/google-bard-favicon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/google-bard-favicon.png"
                            height="auto"
                            width="auto"
                            alt="Google Bard"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Google Bard</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            Google推出的AI聊天对话机器人Bard
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.anthropic.com/product"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="1066"
                      data-url="https://www.anthropic.com/product"
                      class="card no-c is-views mb-4 site-1066"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.anthropic.com/product"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/anthropic-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/anthropic-icon.png"
                            height="auto"
                            width="auto"
                            alt="Claude"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Claude</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            ChatGPT的最为有力的竞争对手之一
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.doubao.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="1063"
                      data-url="https://www.doubao.com"
                      class="card no-c is-views mb-4 site-1063"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.doubao.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/doubao-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/doubao-icon.png"
                            height="auto"
                            width="auto"
                            alt="豆包"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>豆包</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            字节跳动最新推出的免费AI对话助手
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://chat.baidu.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="1061"
                      data-url="https://chat.baidu.com"
                      class="card no-c is-views mb-4 site-1061"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://chat.baidu.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/chat-baidu-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/chat-baidu-icon.png"
                            height="auto"
                            width="auto"
                            alt="百度AI伙伴"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>百度AI伙伴</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            百度最新上线的AI搜索对话工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.modelscope.cn/studios/damo/ModelScopeGPT/summary"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="1058"
                      data-url="https://www.modelscope.cn/studios/damo/ModelScopeGPT/summary"
                      class="card no-c is-views mb-4 site-1058"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.modelscope.cn/studios/damo/ModelScopeGPT/summary"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/modelscope-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/modelscope-icon.png"
                            height="auto"
                            width="auto"
                            alt="魔搭GPT（ModelScopeGPT）"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>魔搭GPT（ModelScopeGPT）</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            阿里达摩院推出的大小模型协同的智能助手，具备作诗、绘画、视频生成、语音播放等多模态能力
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.forefront.ai/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="1056"
                      data-url="https://www.forefront.ai"
                      class="card no-c is-views mb-4 site-1056"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.forefront.ai/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/forefront-ai-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/forefront-ai-icon.png"
                            height="auto"
                            width="auto"
                            alt="Forefront"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Forefront</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            免费版基于GPT-4的AI聊天机器人
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://huggingface.co/chat/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="1054"
                      data-url="https://huggingface.co/chat"
                      class="card no-c is-views mb-4 site-1054"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://huggingface.co/chat/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/huggingchat-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/huggingchat-icon.png"
                            height="auto"
                            width="auto"
                            alt="HuggingChat"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>HuggingChat</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            HuggingFace推出的在线聊天机器人，基于Open
                            Assistant模型
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://cn.bing.com/search?q=Poe&amp;ensearch=1"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="1052"
                      data-url="https://cn.bing.com/search?q=Poe&amp;ensearch=1"
                      class="card no-c is-views mb-4 site-1052"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://cn.bing.com/search?q=Poe&amp;ensearch=1"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/quora-poe-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/quora-poe-icon.png"
                            height="auto"
                            width="auto"
                            alt="Poe"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Poe</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            问答社区Quora推出的问答机器人工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://tigerbot.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="1049"
                      data-url="https://tigerbot.com"
                      class="card no-c is-views mb-4 site-1049"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://tigerbot.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/tigerbot-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/tigerbot-icon.png"
                            height="auto"
                            width="auto"
                            alt="TigerBot"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>TigerBot</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            虎博科技推出的AI对话聊天机器人，基于TigerBot开源大模型
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://stabilityai.us.auth0.com/u/login"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="1047"
                      data-url="https://stabilityai.us.auth0.com/u/login"
                      class="card no-c is-views mb-4 site-1047"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://stabilityai.us.auth0.com/u/login"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/stable-chat-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/stable-chat-icon.png"
                            height="auto"
                            width="auto"
                            alt="Stable Chat"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Stable Chat</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            Stability AI 最新推出的免费聊天对话网站
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://chat.colossalai.org/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="1045"
                      data-url="https://chat.colossalai.org"
                      class="card no-c is-views mb-4 site-1045"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://chat.colossalai.org/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/colossal-chat-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/colossal-chat-icon.png"
                            height="auto"
                            width="auto"
                            alt="ColossalChat"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>ColossalChat</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            Colossal-AI推出的免费开源版ChatGPT聊天机器人替代品
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://cn.bing.com/search?q=Character.AI&amp;ensearch=1"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="1043"
                      data-url="https://cn.bing.com/search?q=Character.AI&amp;ensearch=1"
                      class="card no-c is-views mb-4 site-1043"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://cn.bing.com/search?q=Character.AI&amp;ensearch=1"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/character-ai-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/character-ai-icon.png"
                            height="auto"
                            width="auto"
                            alt="Character.AI"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Character.AI</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            创建虚拟角色并与其对话
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.jasper.ai/chat"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="1041"
                      data-url="https://www.jasper.ai/chat"
                      class="card no-c is-views mb-4 site-1041"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.jasper.ai/chat"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/jasper-ai-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/jasper-ai-icon.png"
                            height="auto"
                            width="auto"
                            alt="Jasper Chat"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Jasper Chat</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            Jasper针对内容创作者出品的AI聊天工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://you.com/search"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="1039"
                      data-url="https://you.com/search"
                      class="card no-c is-views mb-4 site-1039"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://you.com/search"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/youchat-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/youchat-icon.png"
                            height="auto"
                            width="auto"
                            alt="YouChat AI"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>YouChat AI</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI搜索对话工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://writesonic.com/blog/what-is-chatsonic/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="1037"
                      data-url="https://writesonic.com/blog/what-is-chatsonic"
                      class="card no-c is-views mb-4 site-1037"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://writesonic.com/blog/what-is-chatsonic/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/chatsonic-ai-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/chatsonic-ai-icon.png"
                            height="auto"
                            width="auto"
                            alt="ChatSonic"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>ChatSonic</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            WriteSonic出品的ChatGPT竞品
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
              </div>
              <div class="d-flex flex-fill align-items-center mb-4" id="item8">
                <h4 class="text-gray text-lg m-0">
                  <i
                    class="site-tag iconfont icon-tag icon-lg mr-1"
                    id="term-21"
                  ></i>
                  AI图片背景移除
                </h4>
                <div class="flex-fill"></div>
              </div>
              <div class="row io-mx-n2">
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://icons8.com/bgremover"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="617"
                      data-url="https://icons8.com/bgremover"
                      class="card no-c is-views mb-4 site-617"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://icons8.com/bgremover"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/icons8-background-remover-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/icons8-background-remover-icon.png"
                            height="auto"
                            width="auto"
                            alt="Icons8 Background Remover"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Icons8 Background Remover</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            Icons8出品的免费图片背景移除工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://clipdrop.co/remove-background"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="615"
                      data-url="https://clipdrop.co/remove-background"
                      class="card no-c is-views mb-4 site-615"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://clipdrop.co/remove-background"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/clipdrop-icon-1.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/clipdrop-icon-1.png"
                            height="auto"
                            width="auto"
                            alt="ClipDrop Remove Background"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>ClipDrop Remove Background</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            ClipDrop出品的AI图片背景移除工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.erase.bg/zh"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="613"
                      data-url="https://www.erase.bg/zh"
                      class="card no-c is-views mb-4 site-613"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.erase.bg/zh"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/erase-bg-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/erase-bg-icon.png"
                            height="auto"
                            width="auto"
                            alt="Erase.bg"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Erase.bg</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            在线抠图和去除图片背景
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://bgsub.cn/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="611"
                      data-url="https://bgsub.cn"
                      class="card no-c is-views mb-4 site-611"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://bgsub.cn/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/bgsub-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/bgsub-icon.png"
                            height="auto"
                            width="auto"
                            alt="BgSub"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>BgSub</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            免费的保护隐私的AI图片背景去除工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://icons8.com/goprod?utm_source=ai-bot.cn"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="609"
                      data-url="https://icons8.com/goprod?utm_source=ai-bot.cn"
                      class="card no-c is-views mb-4 site-609"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://icons8.com/goprod?utm_source=ai-bot.cn"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/goprod-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/goprod-icon.png"
                            height="auto"
                            width="auto"
                            alt="GoProd"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>GoProd</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            Icons8推出的智能图片背景移除和无损放大二合一Mac应用
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.adobe.com/express/feature/image/remove-background"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="607"
                      data-url="https://www.adobe.com/express/feature/image/remove-background"
                      class="card no-c is-views mb-4 site-607"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.adobe.com/express/feature/image/remove-background"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/adobe-express-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/adobe-express-icon.png"
                            height="auto"
                            width="auto"
                            alt="Adobe Image Background Remover"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Adobe Image Background Remover</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            Adobe Express的图片背景移除工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://removal.ai/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="605"
                      data-url="https://removal.ai"
                      class="card no-c is-views mb-4 site-605"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://removal.ai/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/removal-ai-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/removal-ai-icon.png"
                            height="auto"
                            width="auto"
                            alt="Removal.AI"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Removal.AI</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI图片背景移除工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://magicstudio.com/zh/backgrounderaser/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="603"
                      data-url="https://magicstudio.com/zh/backgrounderaser"
                      class="card no-c is-views mb-4 site-603"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://magicstudio.com/zh/backgrounderaser/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/magicstudio-background-eraser-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/magicstudio-background-eraser-icon.png"
                            height="auto"
                            width="auto"
                            alt="Background Eraser"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Background Eraser</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI自动删除图片背景
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.slazzer.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="601"
                      data-url="https://www.slazzer.com"
                      class="card no-c is-views mb-4 site-601"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.slazzer.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/slazzer-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/slazzer-icon.png"
                            height="auto"
                            width="auto"
                            alt="Slazzer"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Slazzer</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            免费在线抠除图片背景
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.cutout.pro/zh-cn/remove-background"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="599"
                      data-url="https://www.cutout.pro/zh-cn/remove-background"
                      class="card no-c is-views mb-4 site-599"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.cutout.pro/zh-cn/remove-background"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/cutout-pro-icon-2.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/cutout-pro-icon-2.png"
                            height="auto"
                            width="auto"
                            alt="Cutout.Pro抠图"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Cutout.Pro抠图</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI批量抠图去背景
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://bgremover.vanceai.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="597"
                      data-url="https://bgremover.vanceai.com"
                      class="card no-c is-views mb-4 site-597"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://bgremover.vanceai.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/vance-ai-bgremover-icon-1.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/vance-ai-bgremover-icon-1.png"
                            height="auto"
                            width="auto"
                            alt="BGremover"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>BGremover</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            Vance AI推出的图片背景移除工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://tools.picsart.com/image/background-remover/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="595"
                      data-url="https://tools.picsart.com/image/background-remover"
                      class="card no-c is-views mb-4 site-595"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://tools.picsart.com/image/background-remover/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/picsart-quicktools-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/picsart-quicktools-icon.png"
                            height="auto"
                            width="auto"
                            alt="Quicktools Background Remover"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Quicktools Background Remover</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            Picsart旗下的Quicktools推出的图片背景移除工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://zyro.com/tools/image-background-remover"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="593"
                      data-url="https://zyro.com/tools/image-background-remover"
                      class="card no-c is-views mb-4 site-593"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://zyro.com/tools/image-background-remover"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/zyro-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/zyro-icon.png"
                            height="auto"
                            width="auto"
                            alt="Zyro AI Background Remover"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Zyro AI Background Remover</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            Zyro推出的AI图片背景移除工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://photoscissors.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="591"
                      data-url="https://photoscissors.com"
                      class="card no-c is-views mb-4 site-591"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://photoscissors.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/photoscissors-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/photoscissors-icon.png"
                            height="auto"
                            width="auto"
                            alt="PhotoScissors"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>PhotoScissors</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            免费自动图片背景去除
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.yijiankoutu.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="589"
                      data-url="https://www.yijiankoutu.com"
                      class="card no-c is-views mb-4 site-589"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.yijiankoutu.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/yijiankoutu-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/yijiankoutu-icon.png"
                            height="auto"
                            width="auto"
                            alt="一键抠图"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>一键抠图</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            在线一键抠图换背景
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://clippingmagic.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="587"
                      data-url="https://clippingmagic.com"
                      class="card no-c is-views mb-4 site-587"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://clippingmagic.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/clippingmagic-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/clippingmagic-icon.png"
                            height="auto"
                            width="auto"
                            alt="ClippingMagic"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>ClippingMagic</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            魔术般地去除图片背景
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.picup.shop/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="585"
                      data-url="https://www.picup.shop"
                      class="card no-c is-views mb-4 site-585"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.picup.shop/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/picup-shop-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/picup-shop-icon.png"
                            height="auto"
                            width="auto"
                            alt="皮卡智能"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>皮卡智能</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI图片和视频抠图，一键抠图神器
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://hotpot.ai/remove-background"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="583"
                      data-url="https://hotpot.ai/remove-background"
                      class="card no-c is-views mb-4 site-583"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://hotpot.ai/remove-background"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/hotpot-ai-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/hotpot-ai-icon.png"
                            height="auto"
                            width="auto"
                            alt="Hotpot AI Background Remover"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Hotpot AI Background Remover</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            Hotpot.ai推出的图片背景移除工具
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://www.stylized.ai/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="581"
                      data-url="https://www.stylized.ai"
                      class="card no-c is-views mb-4 site-581"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://www.stylized.ai/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/stylized-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/stylized-icon.png"
                            height="auto"
                            width="auto"
                            alt="Stylized"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Stylized</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI产品图背景替换
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
                <div
                  class="url-card io-px-2 col-2a col-sm-2a col-md-2a col-lg-3a col-xl-5a col-xxl-6a"
                >
                  <div class="url-body default">
                    <a
                      href="https://pebblely.com/"
                      target="_blank"
                      rel="external nofollow noopener"
                      data-id="579"
                      data-url="https://pebblely.com"
                      class="card no-c is-views mb-4 site-579"
                      data-toggle="tooltip"
                      data-placement="bottom"
                      title=""
                      data-original-title="https://pebblely.com/"
                    >
                      <div
                        class="card-body url-content d-flex align-items-center"
                      >
                        <div
                          class="url-img rounded-circle mr-2 d-flex align-items-center justify-content-center"
                        >
                          <img
                            class="lazy unfancybox loaded"
                            src="./AI助手 __files/pebblely-icon.png"
                            data-src="http://ai.thinkgs.cn/wp-content/uploads/2023/08/pebblely-icon.png"
                            height="auto"
                            width="auto"
                            alt="Pebblely"
                            data-was-processed="true"
                          />
                        </div>
                        <div class="url-info flex-fill">
                          <div class="text-sm overflowClip_1">
                            <strong>Pebblely</strong>
                          </div>
                          <p class="overflowClip_1 m-0 text-muted text-xs">
                            AI产品图精美背景添加
                          </p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <!-- content end -->
    </div>
    <!-- main-content end -->

    <!-- 自定义代码 -->
    <!-- end 自定义代码 -->
  </div>
</template>

<script setup>
// 可以在这里添加相关逻辑
const scrollRef = ref(null)
const scroll = (i) => {
  scrollRef.value.scrollTop = i * 400
  console.log(i * 400)
}
const scrollToSection = (id) => {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
}
</script>

<style scoped lang="scss">
// @import url("./AI助手 __files/iconfont.css");
// @import url("./AI助手 __files/font_1620678_18rbnd2homc.css");
@import url('./AI助手 __files/bootstrap.min.css');
// @import url("./AI助手 __files/swiper-bundle.min.css");
@import url('./AI助手 __files/style.min.css');
::-webkit-scrollbar {
  display: none;
}
</style>
