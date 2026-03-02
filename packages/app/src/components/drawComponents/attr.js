// 生成数组
const generateFontSizeArray = (start, end, step) => {
  let array = []
  for (let i = start; i <= end; i += step) {
    array.push({ value: i, label: i })
  }
  return array
}

// 生成字体列表
const generateFontFamilyArray = () => {
  const fontArray = []
  const defaultFonts = [
    'v-contextmenu',
    'iconfont',
    'rbicon',
    'feedback-iconfont'
  ]

  const styleSheets = [...document.styleSheets]

  // styleSheets.forEach((sheet) => {
  //   try {
  //     const rules = [...sheet.cssRules]
  //     rules.forEach((rule) => {
  //       if (rule instanceof CSSFontFaceRule) {
  //         const fontFamily = rule.style.fontFamily.replace(/['"]/g, '') // 去掉引号
  //         if (!defaultFonts.includes(fontFamily)) {
  //           fontArray.push({ label: `${fontFamily}`, value: fontFamily })
  //         }
  //       }
  //     })
  //   } catch (e) {
  //     console.log('Unable to access stylesheet:', e)
  //   }
  // })

  // fontArray.find((item) => item.value === 'dingding').label = '钉钉'
  // fontArray.find((item) => item.value === 'AlimamaDongFangDaKai').label =
  //   '阿里妈妈大楷'
  // fontArray.find((item) => item.value === 'YunFengFeiYunTi').label =
  //   '云峰飞云体'

  return fontArray
}
generateFontFamilyArray()

// 功能操作栏 图标数据参数列表
// 历史操作类
export const defaultIcons = [
  {
    content: '撤回',
    icon: 'icon-[icon-park-outline--back]',
    selectedIcon: 'true',
    altText: '撤回',
    power: 'undo'
  },
  {
    content: '重做',
    icon: 'icon-[icon-park-outline--next]',
    selectedIcon: 'true',
    altText: '重做',
    power: 'redo'
  },
  {
    content: '文字',
    icon: 'icon-[icon-park-outline--text-recognition]',
    selectedIcon: 'true',
    altText: '文字',
    power: 'addText'
  },
  {
    content: '图片',
    icon: 'icon-[icon-park-outline--add-picture]',
    selectedIcon: 'true',
    altText: '图片',
    power: 'addPic'
  },
  {
    content: '下载',
    icon: 'icon-[icon-park-outline--download-one]',
    selectedIcon: 'true',
    altText: '下载',
    type: ['dropdown', 'download'],
    popoverArray: [
      {
        value: 'JSON',
        title: 'JSON'
      },
      {
        value: 'SVG',
        title: 'SVG'
      },
      {
        value: 'PNG',
        title: 'PNG'
      },
      {
        value: 'JPG',
        title: 'JPG'
      },
      {
        value: 'PDF',
        title: 'PDF'
      }
    ]
  }
]

// 文字类
export const textIcons = [
  {
    content: '字体',
    // icon: Icons.AddTextTwoIcon,
    altText: '字体',
    type: ['select', 'fontFamily'],
    styleList: 'width: 80px;',
    // placeholder: 'Arial',
    popoverArray: generateFontFamilyArray()
  },
  {
    content: '字号',
    // icon: Icons.AddTextIcon,
    altText: '字号',
    type: ['select', 'fontSize'],
    styleList: 'width: 80px;',
    // placeholder: 16,
    popoverArray: generateFontSizeArray(0, 98, 1)
  },
  {
    content: '间距',
    // icon: Icons.AddTextIcon,
    altText: '间距',
    type: ['select', 'charSpacing'],
    styleList: 'width: 80px;',
    // placeholder: 12,
    popoverArray: generateFontSizeArray(0, 50, 1)
  }
  // {
  //   content: '文本加粗',
  //   icon: Icons.TextBoldIcon,
  //   selectedIcon: IconsHover.TextBoldIcon,
  //   altText: '文本加粗',
  //   power: 'bold'
  // },
  // {
  //   content: '文本斜体',
  //   icon: Icons.TextItalicIcon,
  //   selectedIcon: IconsHover.TextItalicIcon,
  //   altText: '文本斜体',
  //   power: 'italic'
  // },
  // {
  //   content: '下划线',
  //   icon: Icons.TextUnderLineIcon,
  //   selectedIcon: IconsHover.TextUnderLineIcon,
  //   altText: '下划线',
  //   power: 'underline'
  // },
  // {
  //   content: '删除线',
  //   icon: Icons.StrikethroughIcon,
  //   selectedIcon: IconsHover.StrikethroughIcon,
  //   altText: '删除线',
  //   power: 'linethrough'
  // },
  // {
  //   content: '行高',
  //   icon: Icons.LineHeightIcon,
  //   selectedIcon: IconsHover.LineHeightIcon,
  //   type: ['dropdown', 'lineHeight'],
  //   altText: '行高',
  //   popoverArray: [
  //     {
  //       value: 1,
  //       title: 1
  //     },
  //     {
  //       value: 1.25,
  //       title: 1.25
  //     },
  //     {
  //       value: 1.5,
  //       title: 1.5
  //     },
  //     {
  //       value: 2,
  //       title: 2
  //     },
  //     {
  //       value: 3,
  //       title: 3
  //     }
  //   ]
  // }
]

export const layersIcons = {
  content: '图层',
  icon: 'icon-[icon-park-outline--layers]',
  selectedIcon: 'true',
  altText: '图层',
  type: ['dropdown', 'layers'],
  popoverArray: [
    {
      value: 'moveToUp',
      title: '上移一层'
    },
    {
      value: 'moveToDown',
      title: '下移一层'
    },
    {
      value: 'moveToBottom',
      title: '置于底层'
    },
    {
      value: 'moveToTop',
      title: '置于顶层'
    }
  ]
}

export const alignIcons = {
  content: '对齐方式',
  icon: 'icon-[icon-park-outline--align-text-center]',
  selectedIcon: 'true',
  altText: '对齐',
  type: ['dropdown', 'align'],
  popoverArray: [
    {
      icon: 'icon-[icon-park-outline--align-top-two]',
      value: 'top',
      title: '上对齐'
    },
    {
      icon: 'icon-[icon-park-outline--align-bottom-two]',
      value: 'bottom',
      title: '下对齐'
    },
    {
      icon: 'icon-[icon-park-outline--align-left-two]',
      value: 'left',
      title: '左对齐'
    },
    {
      icon: 'icon-[icon-park-outline--align-right-two]',
      value: 'right',
      title: '右对齐'
    },
    {
      icon: 'icon-[icon-park-outline--align-horizontal-center-two]',
      value: 'horizontalCenter',
      title: '水平居中'
    },
    {
      icon: 'icon-[icon-park-outline--align-vertical-center-two]',
      value: 'verticalCenter',
      title: '垂直居中'
    }
  ]
}
