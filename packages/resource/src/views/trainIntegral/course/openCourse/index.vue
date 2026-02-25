<template>
  <div class="app-container">
    <el-row
      ><el-col :span="22" style="margin: 0 auto">
        <div class="w-40 ml-20">
          <router-link
            to="openCourseList"
            style="display: flex"
            class="hover:text-blue-500 transition-colors ml-2"
          >
            <el-icon :size="24" style="margin: auto">
              <Back />
            </el-icon>
            <h2>
              {{
                route.name === "AppendOpenCourse"
                  ? "新增开课"
                  : route.name === "EditOpenCourse"
                  ? "编辑开课"
                  : "开课详情"
              }}
            </h2>
          </router-link>
        </div></el-col
      ></el-row
    >

    <el-form ref="formRef" :label-width="100" :rules="rules" :model="form">
      <el-row>
        <el-col :span="2"></el-col>
        <el-col :span="8">
          <el-form-item label="选择课程">
            <div class="content-wrapper">
              <span v-if="courseList.length">
                <el-tag
                  v-for="iitem in courseList"
                  :key="iitem.strategyTreeCode"
                  style="margin-right: 4px"
                  :disabled="onlyready"
                >
                  {{ iitem.courseName }}
                </el-tag>
                <el-button
                  size="small"
                  type="primary"
                  @click="dialogOpen2 = true"
                  class="ml-1"
                  :disabled="onlyready"
                >
                  修改
                </el-button>
              </span>
              <span v-else style="margin-right: 4px">
                <el-tag type="info">无</el-tag>
                <el-button
                  size="small"
                  type="primary"
                  @click="dialogOpen2 = true"
                  class="ml-1"
                  :disabled="onlyready"
                >
                  添加
                </el-button>
              </span>
            </div>
          </el-form-item>
          <el-form-item label="开课类型" prop="lectureCourseType">
            <el-select
              v-model="form.lectureCourseType"
              placeholder="请选择类型"
              style="width: 100%"
              :disabled="onlyready"
            >
              <el-option
                v-for="item in typeList"
                :key="item.code"
                :label="item.description"
                :value="item.code"
              />
            </el-select>
          </el-form-item>

          <el-form-item label="选择讲师">
            <div class="content-wrapper">
              <span v-if="userList.length">
                <el-tag
                  v-for="iitem in userList"
                  :key="iitem.strategyTreeCode"
                  style="margin-right: 4px"
                  :disabled="onlyready"
                >
                  {{ iitem.userName }}
                </el-tag>
                <el-button
                  size="small"
                  type="primary"
                  @click="dialogOpen3 = true"
                  class="ml-1"
                  :disabled="onlyready"
                >
                  修改
                </el-button>
              </span>
              <span v-else style="margin-right: 4px">
                <el-tag type="info">无</el-tag>
                <el-button
                  size="small"
                  type="primary"
                  @click="dialogOpen3 = true"
                  class="ml-1"
                  :disabled="onlyready"
                >
                  添加
                </el-button>
              </span>
            </div>
          </el-form-item>
          <el-form-item label="讲师积分" prop="userIntegral">
            <el-input v-model="form.userIntegral" :disabled="onlyready"
          /></el-form-item>
        </el-col>
        <el-col :span="2"></el-col>
        <el-col :span="8">
          <el-form-item label="考核" prop="shouldTest">
            <el-radio-group v-model="form.shouldTest" :disabled="onlyready">
              <el-radio :label="0" size="large"> 是 </el-radio>
              <el-radio :label="-1" size="large"> 否 </el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="开课时间" prop="lectureTime">
            <el-date-picker
              v-model="form.lectureTime"
              type="datetime"
              placeholder="请选择开课时间"
              format="YYYY-MM-DD HH:mm:ss"
              value-format="YYYY-MM-DD HH:mm:ss"
              style="width: 100%"
              :default-value="new Date()"
              :disabled="onlyready"
            />
          </el-form-item>

          <el-form-item label="变动记录" prop="remark">
            <el-input v-model="form.remark" :disabled="onlyready" type="textarea" />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <el-row
      ><el-col :span="2"></el-col
      ><el-col :span="20">
        <div class="flex justify-between my-[20px]">
          <div class="flex">
            <div class="flex items-center mr-4">
              <span class="whitespace-nowrap">用户：</span
              ><el-input
                v-model="userName"
                class="mx-[10px]"
                @keydown.enter="search"
                clearable
                @clear="search"
                :disabled="onlyready"
              />
              <el-button type="primary" @click="search" :disabled="onlyready"
                >查找</el-button
              >
            </div>
            <div class="flex items-center mr-4">
              <span class="whitespace-nowrap">考核分数：</span
              ><el-input
                v-model="userPoint"
                class="mx-[10px]"
                @keydown.enter="changeUserPoint"
                :disabled="onlyready"
              />
              <el-button type="primary" @click="changeUserPoint" :disabled="onlyready"
                >确认覆盖</el-button
              >
            </div>
            <div class="flex items-center">
              <span class="whitespace-nowrap">积分：</span
              ><el-input
                v-model="userIntegral"
                class="mx-[10px]"
                @keydown.enter="changeuserIntegral"
                :disabled="onlyready"
              />
              <el-button type="primary" @click="changeuserIntegral" :disabled="onlyready"
                >确认覆盖</el-button
              >
            </div>
          </div>

          <div>
            <el-button type="primary" @click="dialogOpen = true" :disabled="onlyready"
              >选择人员</el-button
            >
            <el-button
              type="danger"
              @click="delList"
              :disabled="onlyready || selection.length === 0"
              >批量删除</el-button
            >
          </div>
        </div></el-col
      ></el-row
    >

    <el-row
      ><el-col :span="2"> </el-col>
      <el-col :span="20"
        ><el-table
          ref="multipleTableRef"
          :data="tableData"
          style="width: 100%"
          @selection-change="handleSelectionChange"
          border
          height="400px"
        >
          <el-table-column type="selection" width="55" />
          <el-table-column label="用户名称" property="userName" />
          <!-- <el-table-column property="name" label="部门" /> -->
          <el-table-column property="address" label="考核分数">
            <template #default="{ row }">
              <div>
                <div v-if="!row.flag">
                  <span class="inline-block w-[240px]">{{ row.userPoint }}</span
                  ><el-icon
                    size="20"
                    @click="
                      () => {
                        if (onlyready) return;
                        row.num1 = row.userPoint;
                        row.flag = true;
                      }
                    "
                    class="float-end cursor-pointer"
                  >
                    <Edit />
                  </el-icon>
                </div>
                <div v-else class="flex items-center">
                  <el-input v-model="row.num1" />
                  <span
                    class="text-blue-600 mx-2 cursor-pointer whitespace-nowrap"
                    @click="
                      () => {
                        row.userPoint = row.num1;
                        row.flag = false;
                      }
                    "
                    >确定</span
                  ><span
                    class="text-red-600 cursor-pointer whitespace-nowrap"
                    @click="
                      () => {
                        row.flag = false;
                        row.num1 = row.userPoint;
                      }
                    "
                    >取消</span
                  >
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column property="address" label="积分">
            <template #default="{ row }">
              <div>
                <div v-if="!row.flag2">
                  <span class="inline-block w-[240px]">{{ row.userIntegral }}</span
                  ><el-icon
                    size="20"
                    @click="
                      () => {
                        if (onlyready) return;
                        row.num2 = row.userIntegral;
                        row.flag2 = true;
                      }
                    "
                    class="float-end cursor-pointer"
                  >
                    <Edit />
                  </el-icon>
                </div>
                <div v-else class="flex items-center">
                  <el-input v-model="row.num2" class="w-[240px]" />
                  <span
                    class="text-blue-600 mx-2 cursor-pointer whitespace-nowrap"
                    @click="
                      () => {
                        row.userIntegral = row.num2;
                        row.flag2 = false;
                      }
                    "
                    >确定</span
                  ><span
                    class="text-red-600 cursor-pointer whitespace-nowrap"
                    @click="
                      () => {
                        row.flag2 = false;
                        row.num2 = row.userIntegral;
                      }
                    "
                    >取消</span
                  >
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column property="address" label="变动记录">
            <template #default="{ row }">
              <div>
                <div v-if="!row.flag3">
                  <span class="inline-block w-[240px]">{{ row.userChangeContent }}</span
                  ><el-icon
                    size="20"
                    @click="
                      () => {
                        if (onlyready) return;
                        row.text = row.userChangeContent;
                        row.flag3 = true;
                      }
                    "
                    class="float-end cursor-pointer"
                  >
                    <Edit />
                  </el-icon>
                </div>
                <div v-else class="flex items-center">
                  <el-input v-model="row.text" class="w-[240px]" />
                  <span
                    class="text-blue-600 mx-2 cursor-pointer whitespace-nowrap"
                    @click="
                      () => {
                        row.userChangeContent = row.text;
                        row.flag3 = false;
                      }
                    "
                    >确定</span
                  ><span
                    class="text-red-600 cursor-pointer whitespace-nowrap"
                    @click="
                      () => {
                        row.flag3 = false;
                        row.text = row.userChangeContent;
                      }
                    "
                    >取消</span
                  >
                </div>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </el-col></el-row
    >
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
    <selectCourse
      v-if="dialogOpen2"
      :open="dialogOpen2"
      @close="dialogOpen2 = false"
      :defaultCodes="courseList.map((i) => i.courseCode)"
      @save="saveCourse"
    ></selectCourse>
    <selectUser
      v-if="dialogOpen3"
      :open="dialogOpen3"
      @close="dialogOpen3 = false"
      :defaultCodes="userList.map((i) => i.userId)"
      @save="saveLecturer"
    ></selectUser>
    <selectUser
      v-if="dialogOpen"
      :open="dialogOpen"
      @close="dialogOpen = false"
      :default="tableData2"
      @save="saveUser"
      selection="multi"
    ></selectUser>
  </div>
</template>
<script setup>
import { ref, reactive, onActivated, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { customPinyin, pinyin } from "pinyin-pro";
import { useBottomBar, usePinyin } from "@qiyin/hooks";
import { ElMessage, ElButton, ElLink } from "element-plus";
import SchoolAPI from "@/api/__generated__/School.ts";
import selectCourse from "@/components/SelectCourse";
import selectUser from "@/components/SelectUser";
import EnumAPI from "@/api/__generated__/Enum.ts";
import { arrayToTree, addPropertyToTree } from "@/utils/dataProcess";
import { YYYYMMDD, YYYYMM, amountFormatter } from "@qiyin/utils";
import afterSubmit from "@/hooks/afterSubmit.ts";
import SelectStaff from "@qiyin/components/SelectStaff";
const route = useRoute();
const router = useRouter();
const form = reactive({
  courseCode: "",
  lectureCourseType: "",
  shouldTest: 0,
  lectureTime: "",
  userIntegral: "",
});
const tableData = ref([]);
const tableData2 = ref([]);
const multipleTableRef = ref(null);
const selection = ref([]);
const submitLoading = ref(false);
const loadSetupDialog = ref(false);
const isSubmit = ref(false);
const categories = ref([]);
const formRef = ref(false);
const useSubmit = afterSubmit();
const cateList = ref([]);
const currentPage = ref(1);
const pagesize = ref(20);
const total = ref(0);
const courseList = ref([]);
const userList = ref([]);
const typeList = ref([]);
const dialogOpen = ref(false);
const dialogOpen2 = ref(false);
const dialogOpen3 = ref(false);
const userName = ref("");
const userPoint = ref("");
const userIntegral = ref("");
const isCopyValue = ref(false);
const onlyready = computed(() => route.name === "DetailOpenCourse");
const rules = reactive({
  lectureCourseType: [
    {
      required: true,
      message: "缺少类型",
      trigger: "blur",
    },
  ],

  shouldTest: [
    {
      required: true,
      message: "缺少考核",
      trigger: "blur",
    },
  ],
  lectureTime: [
    {
      required: true,
      message: "缺少时间",
      trigger: "blur",
    },
  ],
  userIntegral: [
    {
      required: true,
      message: "缺少讲师积分",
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
  if (courseList.value.length === 0) return ElMessage.error("缺失课程");
  if (userList.value.length === 0) return ElMessage.error("缺失讲师");
  if (tableData2.value.length === 0) return ElMessage.error("缺失参与人员");
  const body = {
    ...form,
  };
  body.courseCode = courseList.value[0].courseCode;
  body.userList = JSON.parse(JSON.stringify(tableData2.value));
  let arr = body.userList.filter((i) => i.userId === userList.value[0].userId);
  if (arr.length) {
    arr[0].lectureJoinType = 1;
    arr[0].userIntegral = form.userIntegral;
    arr[0].userChangeContent = form.userChangeContent;
  } else {
    let obj = {
      lectureJoinType: 1,
      userId: userList.value[0].userId,
      userPoint: 0,
      userIntegral: form.userIntegral,
      userChangeContent: form.userChangeContent,
    };
    body.userList.push(obj);
  }
  if (route.name === "AppendOpenCourse") {
    const res = await SchoolAPI.saveLecture(body);

    if (res.code == 200) {
      useSubmit({ to: "OpenCourseList" });
      ElMessage.success("新增成功");
    }
  } else {
    const res = await SchoolAPI.updateLecture(body);

    if (res.code == 200) {
      router.push({ name: "OpenCourseList" });

      ElMessage.success("编辑成功");
    }
  }
};

const init = async () => {
  if (route.name === "AppendOpenCourse" && localStorage.getItem("openCourse")) {
    loadSetupDialog.value = true;
  }

  const res1 = await EnumAPI.getEnumValues({ name: "LectureCourseTypeEnum" });
  typeList.value = res1;
  if (route.query.code) {
    editInit();
  }
};
const editInit = async () => {
  isCopyValue.value = route.query.code;
  const res = await SchoolAPI.getLectureDetail({ id: route.query.code });
  Object.assign(form, res.data);
  courseList.value[0] = {
    courseName: res.data.courseName,
    courseCode: res.data.courseCode,
  };
  form.lectureTime = YYYYMMDD(form.lectureTime);
  res.data.userList.map((item) => {
    item.num1 = item.userPoint;
    item.num2 = item.userIntegral;
    item.text = item.userChangeContent;
    if (item.lectureJoinType == 1) {
      userList.value[0] = item;
      form.userIntegral = item.userIntegral;
      form.userChangeContent = item.userChangeContent;
    }
  });
  res.data.userList = res.data.userList.filter(
    (i) => i.userId !== userList.value[0].userId
  );
  tableData.value = res.data.userList;
  tableData2.value = res.data.userList;
};
const saveData = () => {
  form.userList = userList.value;
  form.tableData2 = tableData2.value;
  form.courseList = courseList.value;
  localStorage.setItem("openCourse", JSON.stringify(form));
  ElMessage({
    message: "保存成功",
    type: "success",
  });
};

const loadSetup = () => {
  let data = localStorage.getItem("openCourse");
  Object.assign(form, JSON.parse(data));
  userList.value = form.userList;
  tableData2.value = form.tableData2;
  tableData.value = form.tableData2;
  courseList.value = form.courseList;
};
const removeSetup = () => {
  localStorage.removeItem("openCourse");
};

useBottomBar((h) => {
  return route.name === "DetailOpenCourse"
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
const saveUser = (val) => {
  val.map((item) => {
    if (item.lectureJoinType == null) {
      item.userPoint = 0;
      item.num1 = 0;
      item.userIntegral = 0;
      item.num2 = 0;
      item.lectureJoinType = 0;
      item.userChangeContent = "";
      item.text = "";
    }
  });
  tableData.value = val;
  tableData2.value = val;
  total.value = val.length;
  dialogOpen.value = false;
};
const search = () => {
  currentPage.value = 1;
  let arr = [];
  tableData2.value.map((item) => {
    if (item.userName.includes(userName.value)) {
      arr.push(item);
    }
  });

  tableData.value = arr;
};
const handleSelectionChange = (val) => {
  selection.value = val;
};

const saveLecturer = (val) => {
  userList.value = val;
  dialogOpen3.value = false;
};
const saveCourse = (val) => {
  courseList.value = val;
  dialogOpen2.value = false;
};
const delList = () => {
  selection.value.map((item) => {
    tableData2.value = tableData2.value.filter((i) => i.userId !== item.userId);
    tableData.value = tableData.value.filter((i) => i.userId !== item.userId);
  });
};
const disabledDate = (time) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0); // 清除时间部分
  return time.getTime() < today.getTime();
};
const changeUserPoint = () => {
  tableData.value.map((item) => {
    item.userPoint = userPoint.value;
  });
  tableData2.value.map((item) => {
    item.userPoint = userPoint.value;
  });
};
const changeuserIntegral = () => {
  tableData.value.map((item) => {
    item.userIntegral = userIntegral.value;
  });
  tableData2.value.map((item) => {
    item.userIntegral = userIntegral.value;
  });
};
onActivated(() => {
  if (route.name !== "AppendOpenCourse") {
    if (isCopyValue.value !== route.query.code) {
      isCopyValue.value = route.query.code;
      editInit();
    }
  }
});

init();
</script>
<style scoped lang="scss">
.content-wrapper {
  border: 1px solid #dfdfdf;
  width: 100%;
  border-radius: 4px;
  padding: 0px 8px 3px;
}
</style>
