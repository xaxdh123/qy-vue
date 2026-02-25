<template>
  <div class="app-container">
    <el-row
      ><el-col :span="22" style="margin: 0 auto">
        <div class="w-40 ml-20">
          <router-link
            to="courseList"
            style="display: flex"
            class="hover:text-blue-500 transition-colors ml-2"
          >
            <el-icon :size="24" style="margin: auto">
              <Back />
            </el-icon>
            <h2>
              {{
                route.name === "AppendCourse"
                  ? "新增课程"
                  : route.name === "EditCourse"
                  ? "编辑课程"
                  : "课程详情"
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
          <el-form-item label="名称" prop="courseName">
            <el-input
              ref="formRefName"
              v-model="form.courseName"
              :disabled="onlyready"
              autofocus
              maxlength="28"
              show-word-limit
              @input="capitalize"
              placeholder="请输入名称"
            />
          </el-form-item>
          <el-form-item label="分类" prop="courseCateCode">
            <el-tree-select
              v-model="form.courseCateCode"
              class="w-full"
              :data="categories"
              clearable
              placeholder="请选择分类"
              check-strictly
              :disabled="onlyready"
              :render-after-expand="false"
            />
          </el-form-item>
          <!-- 
          <el-form-item label="视频" prop="courseVideoUrl ">
            <el-upload
              class="avatar-uploader"
              :action="uploadFileUrl"
              :show-file-list="false"
              :on-success="handleAvatarSuccess"
              :before-upload="beforeAvatarUpload"
              name="multipartFiles"
              :disabled="onlyready"
            >
              <video
                v-if="form.courseVideoUrl"
                class="avatar h-full w-full"
                :src="form.courseVideoUrl"
              ></video>
              <el-icon v-else class="avatar-uploader-icon">
                <Plus />
              </el-icon>
            </el-upload>
            <el-upload
              class="avatar-uploader"
              :http-request="(opts) => uploadfile(opts)"
              name="multipartFiles"
              :disabled="onlyready"
            >
              <video
                v-if="form.courseVideoUrl"
                class="avatar h-full w-full"
                :src="form.courseVideoUrl"
              ></video>
              <el-icon v-else class="avatar-uploader-icon">
                <Plus />
              </el-icon>
            </el-upload>
          </el-form-item> -->
        </el-col>
        <el-col :span="2"></el-col>
        <el-col :span="8">
          <el-form-item label="编码" prop="courseCode">
            <el-input
              v-model="form.courseCode"
              :disabled="onlyready || route.name == 'EditCourse'"
              placeholder="输入名称后自动填充"
              maxlength="28"
              show-word-limit
            >
              <template #prepend> SC- </template>
            </el-input>
          </el-form-item>
          <el-form-item label="排序" prop="sortNo">
            <el-input v-model="form.sortNo" :disabled="onlyready" />
          </el-form-item>
          <el-form-item label="说明" prop="remark">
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
import SchoolAPI from "@/api/__generated__/School.ts";
import { arrayToTree, addPropertyToTree } from "@/utils/dataProcess";
import CourseAPI from "@/api/__generated__/Course.ts";
// import afterSubmit from '@/hooks/afterSubmit'
// import SparkMD5 from "spark-md5";
import afterSubmit from "@/hooks/afterSubmit.ts";
import { getToken } from "@/utils/auth";
const route = useRoute();
const router = useRouter();
const form = reactive({
  courseCode: "",
  courseName: "",
  courseCateCode: "",
  courseVideoUrl: "",
  remark: "",
  sortNo: 0,
  updateVersion: 0,
});
const CHUNK_SIZE = 5 * 1024 * 1024; // 5MB
const fileHash = ref("");
// 创建文件分片

const tableData = ref([]);
const submitLoading = ref(false);
const loadSetupDialog = ref(false);
const isCopyValue = ref(false);
const isSubmit = ref(false);
const categories = ref([]);
const formRef = ref(false);
const useSubmit = afterSubmit();
const uploadFileUrl = ref(import.meta.env.VITE_APP_BASE_API + "upload");
const cateList = ref([]);
const upload = ref(null);
const onlyready = computed(() => route.name === "DetailCourse");
const rules = reactive({
  courseName: [
    {
      required: true,
      message: "缺少名称",
      trigger: "blur",
    },
  ],

  courseCode: [
    {
      required: true,
      message: "缺少编码",
      trigger: "blur",
    },
  ],
  sortNo: [
    {
      required: true,
      message: "缺少排序",
      trigger: "blur",
    },
  ],
  courseCateCode: [
    {
      required: true,
      message: "缺少分类",
      trigger: "blur",
    },
  ],
});

const capitalize = (val) => {
  if (route.name == "AppendCourse") {
    let code = pinyin(val, { pattern: "first", type: "array" }).join("");
    form.courseCode = pinyin(code, {
      toneType: "none",
    })
      .replace(/\s/g, "")
      .toUpperCase();
  }
};
const save = async () => {
  const validate = await formRef.value.validate();
  if (!validate) return;
  const body = {
    ...form,
  };
  if (!body.courseCode.includes("SC-")) {
    body.courseCode = "SC-" + body.courseCode;
  }

  if (route.name == "AppendCourse") {
    const res = await SchoolAPI.saveCourse(body);

    if (res.code == 200) {
      useSubmit({ to: "CourseList" });
      ElMessage.success("新增成功");
    }
  } else {
    const res = await SchoolAPI.upCourse(body);

    if (res.code == 200) {
      isSubmit.value = true;
      ElMessage.success("编辑成功");
      router.push({ path: "courseList" });
    }
  }
};

const init = async () => {
  if (route.name === "AppendCourse" && localStorage.getItem("course")) {
    loadSetupDialog.value = true;
  }
  const res = await CourseAPI.getCategoryList();
  cateList.value = res.data;
  const tree = arrayToTree(res.data, "courseCateCode");
  addPropertyToTree(tree, "cateName", "courseCateCode");
  categories.value = tree;
  if (route.query.category) {
    form.courseCateCode = route.query.category;
  }
  if (route.query.code) {
    isCopyValue.value = route.query.code;
    const res = await SchoolAPI.getCourseDetails({ code: route.query.code });
    res.data.courseCode = res.data.courseCode.split("SC-")[1];
    Object.assign(form, res.data);
  }
};
const saveData = () => {
  localStorage.setItem("course", JSON.stringify(form));
  ElMessage({
    message: "保存成功",
    type: "success",
  });
};

const loadSetup = () => {
  let data = localStorage.getItem("course");
  Object.assign(form, JSON.parse(data));
};
const removeSetup = () => {
  localStorage.removeItem("course");
};
init();
useBottomBar((h) => {
  return route.name === "DetailCourse"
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
  if (route.name !== "AppendCourse") {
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
      form.courseCateCode = route.query.category;
    }
  }
});

const handleAvatarSuccess = (file, res) => {
  form.courseVideoUrl = file.urls;
  ElMessage.success("上传成功");
};
const beforeAvatarUpload = async (file) => {
  let arr = file.name.split(".");
  if (arr[1] !== "mp4") {
    ElMessage.error("请选择视频上传");
    return false;
  }
};
const uploadfile = async (opts) => {
  let arr = opts.file.name.split(".");
  if (arr[1] !== "mp4") {
    ElMessage.error("请选择视频上传");
    return false;
  }
  const chunks = createChunks(opts.file);
  console.log(opts.file);
  fileHash.value = await calculateHash(opts.file);
  // 校验文件、文件分片是否存在
  const verifyRes = await verify(fileHash.value, opts.file.name);
  const { existFile, existChunks } = verifyRes.data;
  if (existFile) return;
  uploadChunks(chunks);
};

// 创建文件分片
const createChunks = (file) => {
  let start = 0;
  const chunks = [];
  while (start < file.size) {
    chunks.push(file.slice(start, start + CHUNK_SIZE));
    start += CHUNK_SIZE;
  }
  return chunks;
};
const calculateHash = (file) => {
  return new Promise((resolve) => {
    const fileReader = new FileReader();
    fileReader.readAsArrayBuffer(file);
    fileReader.onload = function (e) {
      const spark = new SparkMD5.ArrayBuffer();
      spark.append(e.target.result);
      resolve(spark.end());
    };
  });
};
const uploadChunks = async (chunks) => {
  const formDatas = chunks
    .map((chunk, index) => ({
      fileHash: fileHash.value,
      chunkHash: fileHash.value + "-" + index,
      chunk,
    }))
    .map((item) => {
      const formData = new FormData();
      formData.append("fileHash", item.fileHash);
      formData.append("chunkHash", item.chunkHash);
      formData.append("chunk", item.chunk);
      return formData;
    });

  const taskPool = formDatas.map((formData) => () =>
    fetch(uploadFileUrl.value, {
      method: "POST",
      body: formData,
    })
  );

  // 控制请求并发
  await concurRequest(taskPool, 6);
};
const concurRequest = (taskPool, max) => {
  return new Promise((resolve) => {
    if (taskPool.length === 0) {
      resolve([]);
      return;
    }

    const results = [];
    let index = 0;
    let count = 0;

    const request = async () => {
      if (index === taskPool.length) return;
      const i = index;
      const task = taskPool[index];
      index++;
      try {
        results[i] = await task();
      } catch (err) {
        results[i] = err;
      } finally {
        count++;
        if (count === taskPool.length) {
          resolve(results);
        }
        request();
      }
    };

    const times = Math.min(max, taskPool.length);
    for (let i = 0; i < times; i++) {
      request();
    }
  });
};
// 校验文件、文件分片是否存在
const verify = (fileHash, fileName) => {
  return fetch("http://localhost:3000/verify", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      fileHash,
      fileName,
    }),
  }).then((res) => res.json());
};
</script>
