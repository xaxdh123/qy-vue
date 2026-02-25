import { defineComponent, ref, onMounted, h, computed, watch } from 'vue'

/**
 * 自动计算一个数字的小数位数
 * @param {number} num
 * @returns {number}
 */
function getDecimalPlaces(num) {
  const numStr = String(num);
  if (numStr.includes('.')) {
    // 返回小数点后的字符串长度
    return numStr.split('.')[1].length;
  }
  // 如果没有小数点，返回 0
  return 0;
}

const CountUp = defineComponent({
  props: {
    endValue: {
      type: Number,
      required: true
    },
    duration: {
      type: Number,
      default: 1000
    },
    /**
     * 要显示的小数位数。
     * 如果不传（默认为 null），将自动根据 endValue 推断。
     */
    decimals: {
      type: Number,
      default: null // 默认改为 null
    }
  },
  setup(props) {
    const currentValue = ref(0);

    // 1. 自动计算 endValue 的小数位数
    const autoDecimals = computed(() => {
      return getDecimalPlaces(props.endValue);
    });

    // 2. 决定最终使用的小数位数
    const resolvedDecimals = computed(() => {
      // 如果用户明确传入了 decimals (不是 null)，则优先使用用户的值
      if (props.decimals !== null) {
        return props.decimals;
      }
      // 否则，使用自动计算的值
      return autoDecimals.value;
    });

    // 3. 格式化显示的值
    const displayedValue = computed(() => {
      // 使用最终计算出的小数位数
      return currentValue.value.toFixed(resolvedDecimals.value);
    });

    // 动画逻辑
    const animate = (startTime) => {
      const endValue = props.endValue;

      function updateValue() {
        const currentTime = Date.now();
        const elapsed = currentTime - startTime;

        if (elapsed < props.duration) {
          currentValue.value = (elapsed / props.duration) * endValue;
          requestAnimationFrame(updateValue);
        } else {
          currentValue.value = endValue;
        }
      }
      requestAnimationFrame(updateValue);
    };

    onMounted(() => {
      animate(Date.now());
    });
    
    // 监听 endValue 变化，重新开始动画
    // (这是一个额外的改进，使组件更健壮)
    watch(() => props.endValue, () => {
        // 当 endValue 变化时，从 0 重新开始动画
        currentValue.value = 0;
        animate(Date.now());
    });

    return () => h('span', { class: 'count-up' }, displayedValue.value);
  }
});

export default CountUp;