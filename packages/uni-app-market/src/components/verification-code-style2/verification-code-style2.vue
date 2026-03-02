<template>
  <view class="acqui_verification_code">
    <view class="verification_code_continor">
      <view
        v-for="(item, index) in latticeNum"
        :key="index"
        class="verification_code_item"
        :style="latticeSty(index)"
        @tap="latticeFoc(index)"
      >
        <template v-if="inputValues[index]">
          <view v-if="ciphertextSty == 1" class="point"></view>
          <template v-else>
            {{ ciphertextSty == 2 ? "*" : inputValues[index] }}
          </template>
        </template>
      </view>
    </view>
    <div class="input_info">
      <textarea
        ref="input"
        :type="inputType"
        v-model="inputValues"
        cursor="-1"
        cursor-color="transparent"
        class="input h-[1px] w-full text-[transparent] caret-transparent"
        :maxlength="latticeNum"
        :show-menu-by-longpress="false"
        :focus="focusFlag"
        @input="inputVal"
        @blur="blur"
        @focus="focus"
      />
    </div>
  </view>
</template>

<script>
export default {
  props: {
    // 输入框框框的个数
    latticeNum: {
      type: Number,
      default: 4,
    },
    // 输入框框框大小
    latticeSize: {
      type: Number,
      default: 100,
    },
    // 未选中样式
    borderStyle: {
      type: String,
      default: "border-bottom:1px solid gray;",
    },
    // 选中的样式
    borderCheckStyle: {
      type: String,
      default: "border: 1px solid red !important;",
    },
    // input类型
    inputType: {
      type: String,
      default: "number",
    },
    // 失去焦点后是否继续显示，当前所对焦的输入框（样式）
    blurShow: {
      type: Boolean,
      default: false,
    },
    // 密文样式  1 圆点样式    2 星号 *  样式   默认为0   无密文
    ciphertextSty: {
      type: Number,
      default: 0,
    },
    // 是否允许修改/填写某一个框框的值
    updateOne: {
      type: Boolean,
      default: false,
    },
    num: {
      type: Number,
      default: 0,
    },
  },
  data() {
    return {
      inputValues: "", //输入的值
      blurShowLocal: true,
      focusFlag: false,
    };
  },
  mounted() {
    this.blurShowLocal = this.blurShow;
  },
  methods: {
    latticeSty(index) {
      let str =
        this.blurShowLocal &&
        (this.inputValues.length == index ||
          (this.inputValues.length == this.latticeNum && index == this.latticeNum - 1))
          ? this.borderCheckStyle
          : this.borderStyle;
      str += `;width:${this.latticeSize}rpx;height:${this.latticeSize}rpx`;
      return str;
    },
    // 获取输入框的值
    getValue() {
      return this.inputValues;
    },
    /**
     * 输入框值改变
     */
    inputVal(e) {
      console.log(e);
      // this.inputValues = e.detail.value;
      this.$emit("inputVerificationChange", this.inputValues);
    },
    // 设置验证码的值
    /**
     * verificationCodeValue
     */
    setVerificationCode(verificationCodeValue) {
      if (!verificationCodeValue) return;
      this.inputValues = verificationCodeValue;
    },
    /**
     * 清空验证码的值
     */
    cleanVal() {
      this.inputValues = "";
    },
    latticeFoc(index) {
      this.focusFlag = true;
    },
    blur() {
      this.focusFlag = false;
      !this.blurShow ? (this.blurShowLocal = false) : "";
    },
    focus() {
      !this.blurShow ? (this.blurShowLocal = true) : "";
    },
  },
  watch: {
    "$props.num": {
      handler() {
        this.cleanVal();
      },
    },
  },
};
</script>

<style lang="scss">
.acqui_verification_code {
  position: relative;
  .verification_code_continor {
    display: flex;
    justify-content: center;
    text-align: center;
    position: absolute;
    background: #fff;
    top: 0;
    left: 0;
    z-index: 9999;
    width: 100%;
    .verification_code_item {
      width: 60rpx;
      height: 60rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      display: flex;
    }

    .verification_code_item:not(:first-child) {
      margin-left: 20rpx;
    }
    .point {
      width: 10rpx;
      height: 10rpx;
      background-color: black;
      border-radius: 200px;
    }
  }

  .input_info {
    width: 100%;
    height: 100%;
    position: absolute;
    top: 0;
    left: 0;
    z-index: 8;
    display: flex;
    justify-content: center;
  }
}
</style>
