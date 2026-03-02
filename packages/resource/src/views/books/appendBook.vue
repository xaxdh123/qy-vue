<template>
  <div class="app-container">
    <el-row
      ><el-col :span="22" style="margin: 0 auto">
        <div :class="phoneFlag ? 'w-40' : 'w-40 ml-20'">
          <router-link
            to="booksList"
            style="display: flex"
            class="hover:text-blue-500 transition-colors ml-2"
          >
            <el-icon :size="24" style="margin: auto">
              <Back />
            </el-icon>
            <h2>
              {{
                route.name === "AppendBook"
                  ? "新增图书"
                  : route.name === "EditBook"
                  ? "编辑图书"
                  : "图书详情"
              }}
            </h2>
          </router-link>
        </div></el-col
      ></el-row
    >

    <el-form
      ref="formRef"
      :label-width="phoneFlag ? 60 : 100"
      :rules="rules"
      :model="form"
    >
      <el-row>
        <el-col :span="2"></el-col>
        <el-col :span="phoneFlag ? 24 : 8">
          <el-form-item label="名称" prop="bookName">
            <el-input
              ref="formRefName"
              v-model="form.bookName"
              :disabled="onlyready"
              autofocus
              maxlength="28"
              show-word-limit
              @input="capitalize"
              placeholder="请输入图书名称"
            />
          </el-form-item>
          <el-form-item label="分类" prop="bookCateCode">
            <el-tree-select
              v-model="form.bookCateCode"
              class="w-full"
              :data="categories"
              clearable
              placeholder="请选择分类"
              check-strictly
              :disabled="onlyready"
              :render-after-expand="false"
            />
          </el-form-item>
          <el-form-item label="排序" prop="sortNo">
            <el-input v-model="form.sortNo" :disabled="onlyready" />
          </el-form-item>
          <el-form-item label="数量" prop="bookNum">
            <el-input v-model="form.bookNum" type="number" :disabled="onlyready" />
          </el-form-item>
        </el-col>
        <el-col :span="2"></el-col>
        <el-col :span="phoneFlag ? 24 : 8">
          <el-form-item label="编码" prop="bookCode">
            <el-input
              v-model="form.bookCode"
              :disabled="onlyready || route.name == 'EditBook'"
              placeholder="输入名称后自动填充"
              maxlength="28"
              show-word-limit
            >
              <template #prepend> BO- </template>
            </el-input>
          </el-form-item>
          <el-form-item label="状态" prop="curStatus">
            <el-radio-group v-model="form.curStatus" :disabled="onlyready">
              <el-radio :label="0" size="large"> 启用 </el-radio>
              <el-radio :label="-1" size="large"> 禁用 </el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="备注" prop="remark">
            <el-input v-model="form.remark" :disabled="onlyready" type="textarea" />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <el-dialog v-model="loadSetupDialog" title="加载保存内容" width="300px" draggable>
      <span>是否加载上次保存的内容</span>
      <template #footer>
        <span class="dialog-footer">
          <el-button
            type="danger"
            @click="
              () => {
                removeSetup();

                loadSetupDialog = false;
              }
            "
            >舍弃</el-button
          >
          <el-button
            type="primary"
            @click="
              () => {
                loadSetup();
                loadSetupDialog = false;
              }
            "
          >
            加载
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>
<script setup>
import { ref, reactive, onActivated, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { customPinyin, pinyin } from "pinyin-pro";
import { useBottomBar, usePinyin } from "@qiyin/hooks";
import { ElMessage, ElButton, ElLink } from "element-plus";
import BookAPI from "@/api/__generated__/Book.ts";
import BookCategoryAPI from "@/api/__generated__/BookCategory.ts";
import { arrayToTree, addPropertyToTree } from "@/utils/dataProcess";
// import afterSubmit from '@/hooks/afterSubmit'
import afterSubmit from "@/hooks/afterSubmit.ts";
const route = useRoute();
const router = useRouter();
const form = reactive({
  bookCode: "",
  bookName: "",
  remark: "",
  curStatus: 0,
  updateVersion: "",
  sortNo: 0,
  bookNum: 0,
});
const tableData = ref([]);
const selection = ref([]);
const selection2 = ref([]);
const selection3 = ref([]);
const userTableData = ref([]);
const orgTableData = ref([]);
const orgSelectData = ref([]);
const submitLoading = ref(false);
const loadSetupDialog = ref(false);
const isCopyValue = ref(false);
const isSubmit = ref(false);
const categories = ref([]);
const formRef = ref(false);
const useSubmit = afterSubmit();
const phoneFlag = ref(false);
const cateList = ref([]);
const onlyready = computed(() => route.name === "DetailBook");
const mediaQuery = window.matchMedia("(max-width: 600px)");
const rules = reactive({
  bookName: [
    {
      required: true,
      message: "缺少名称",
      trigger: "blur",
    },
  ],

  curStatus: [
    {
      required: true,
      message: "缺少状态",
      trigger: "blur",
    },
  ],
  bookCode: [
    {
      required: true,
      message: "缺少编码",
      trigger: "blur",
    },
  ],
  bookNum: [
    {
      required: true,
      message: "缺少数量",
      trigger: "blur",
    },
  ],
  bookCateCode: [
    {
      required: true,
      message: "缺少分类",
      trigger: "blur",
    },
  ],
});

const capitalize = (val) => {
  if (route.name == "AppendBook") {
    let code = pinyin(val, { pattern: "first", type: "array" }).join("");
    form.bookCode = pinyin(code, {
      toneType: "none",
    })
      .replace(/\s/g, "")
      .toUpperCase();

    if (form.bookCateCode != "") {
      cateList.value.map((item) => {
        if (item.bookCateCode === form.bookCateCode) {
          let code = pinyin(item.cateName, {
            pattern: "first",
            type: "array",
          }).join("");
          form.bookCode =
            pinyin(code, {
              toneType: "none",
            })
              .replace(/\s/g, "")
              .toUpperCase() +
            "-" +
            form.bookCode;
        }
      });
    }
  }
};
const save = async () => {
  const validate = await formRef.value.validate();
  if (!validate) return;
  const body = {
    ...form,
  };
  if (!body.bookCode.includes("BO-")) {
    body.bookCode = "BO-" + body.bookCode;
  }

  if (route.name == "AppendBook") {
    const res = await BookAPI.saveVariable(body);

    if (res.code == 200) {
      useSubmit({ to: "BooksList" });
      ElMessage.success("新增成功");
    }
  } else {
    const res = await BookAPI.upBook(body);

    if (res.code == 200) {
      isSubmit.value = true;
      ElMessage.success("编辑成功");
      router.push({ path: "booksList" });
    }
  }
};
function handleScreenWidthChange(event) {
  if (event.matches) {
    phoneFlag.value = true;
  } else {
    phoneFlag.value = false;
  }
}
handleScreenWidthChange(mediaQuery);
mediaQuery.addListener(handleScreenWidthChange);
const init = async () => {
  if (route.name === "AppendBook" && localStorage.getItem("book")) {
    loadSetupDialog.value = true;
  }
  const res = await BookCategoryAPI.getCategoryList();
  cateList.value = res.data;
  const tree = arrayToTree(res.data, "bookCateCode");
  addPropertyToTree(tree, "cateName", "bookCateCode");
  categories.value = tree;
  if (route.query.category) {
    form.bookCateCode = route.query.category;
  }
  if (route.query.code) {
    isCopyValue.value = route.query.code;
    const res = await BookAPI.getBookDetails({ code: route.query.code });
    res.data.bookCode = res.data.bookCode.split("BO-")[1];
    Object.assign(form, res.data);
  }
};
const saveData = () => {
  form.tableData = tableData.value;
  form.userTableData = userTableData.value;
  localStorage.setItem("book", JSON.stringify(form));
  ElMessage({
    message: "保存成功",
    type: "success",
  });
};

const loadSetup = () => {
  let data = localStorage.getItem("book");
  Object.assign(form, JSON.parse(data));
};
const removeSetup = () => {
  localStorage.removeItem("book");
};
init();
useBottomBar((h) => {
  return route.name === "DetailBook"
    ? null
    : h("div", {}, [
        h(
          ElButton,
          {
            type: "primary",
            loading: submitLoading.value,
            onClick() {
              save();
            },
          },
          { default: () => "提交" }
        ),
        h(
          ElButton,
          {
            onClick() {
              saveData();
            },
          },
          { default: () => "保存" }
        ),
      ]);
});
onActivated(() => {
  if (route.name !== "AppendBook") {
    if (isCopyValue.value !== route.query.code) {
      isCopyValue.value = route.query.code;
      init();
    } else {
      if (isSubmit.value) {
        init();
      }
    }
  } else {
    if (route.query.category) {
      form.bookCateCode = route.query.category;
    }
  }
});
const saveOrg = ({ selection }) => {
  dialogOpen3.value = false;
  orgTableData.value = [];
  selection.map((item) => {
    item.select.map((item2) => {
      let obj = {
        ...item,
        strategyTypeName: item2.strategyTypeName,
        strategyTypeCode: item2.strategyTypeCode,
      };
      orgTableData.value.push(obj);
    });
  });
};
const openOrg = () => {
  dialogOpen3.value = true;
  let arr = [];
  orgTableData.value.map((item) => {
    if (arr.length == 0) {
      let obj = {
        ...item,
        orgLimitVOList: [
          {
            strategyTypeCode: item.strategyTypeCode,
            strategyTypeName: item.strategyTypeName,
          },
        ],
      };
      arr.push(obj);
    } else {
      let indexTag = arr.findIndex((i) => i.strategyGroupCode === item.strategyGroupCode);
      if (indexTag === -1) {
        let obj = {
          ...item,
          orgLimitVOList: [
            {
              strategyTypeCode: item.strategyTypeCode,
              strategyTypeName: item.strategyTypeName,
            },
          ],
        };
        arr.push(obj);
      } else {
        let obj = {
          strategyTypeCode: item.strategyTypeCode,
          strategyTypeName: item.strategyTypeName,
        };
        arr[indexTag].orgLimitVOList.push(obj);
      }
    }
  });

  orgSelectData.value = arr;
  orgSelectData.value.map((item) => {
    const id = Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
    item.id = id;
  });
  dialogOpen3.value = true;
};
watch(
  () => form.bookCateCode,
  () => {
    if (route.name === "AppendBook") {
      let arr = form.bookCode.split("-");

      if (arr.length > 1) {
        form.bookCode = arr[1];
      }
      cateList.value.map((item) => {
        if (item.bookCateCode === form.bookCateCode) {
          let code = pinyin(item.cateName, {
            pattern: "first",
            type: "array",
          }).join("");
          form.bookCode =
            pinyin(code, {
              toneType: "none",
            })
              .replace(/\s/g, "")
              .toUpperCase() +
            "-" +
            form.bookCode;
        }
      });
    }
  }
);
</script>
