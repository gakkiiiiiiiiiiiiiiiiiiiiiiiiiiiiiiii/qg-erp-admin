<script setup lang="ts">
import { computed, onMounted, reactive, ref } from "vue";
import { ElMessage } from "element-plus";
import { api } from "@/services/api";
import type { AccessCatalog, Role, UserAccount } from "@/types";

defineOptions({
  name: "QGAccess"
});

const loading = ref(false);
const roles = ref<Role[]>([]);
const users = ref<UserAccount[]>([]);
const catalog = ref<AccessCatalog>({
  menus: [],
  permissions: [],
});

const roleDialogVisible = ref(false);
const userDialogVisible = ref(false);
const editingRoleId = ref("");
const editingUserId = ref("");

const roleForm = reactive({
  code: "",
  name: "",
  status: "active",
  remark: "",
  permissions: [] as string[],
  menuKeys: [] as string[],
});

const userForm = reactive({
  username: "",
  password: "",
  nickname: "",
  roles: [] as string[],
  permissions: [] as string[],
  status: "active",
});

const roleOptions = computed(() =>
  roles.value.map(item => ({
    label: `${item.name} (${item.code})`,
    value: item.code,
  })),
);

async function refresh() {
  loading.value = true;
  try {
    const [roleList, userList, accessCatalog] = await Promise.all([
      api.roles(),
      api.users(),
      api.accessCatalog(),
    ]);
    roles.value = roleList;
    users.value = userList;
    catalog.value = accessCatalog;
  } finally {
    loading.value = false;
  }
}

function openCreateRole() {
  editingRoleId.value = "";
  roleForm.code = "";
  roleForm.name = "";
  roleForm.status = "active";
  roleForm.remark = "";
  roleForm.permissions = [];
  roleForm.menuKeys = [];
  roleDialogVisible.value = true;
}

function openEditRole(role: Role) {
  editingRoleId.value = role.id;
  roleForm.code = role.code;
  roleForm.name = role.name;
  roleForm.status = role.status;
  roleForm.remark = role.remark;
  roleForm.permissions = role.permissions.split(",").filter(Boolean);
  roleForm.menuKeys = role.menuKeys.split(",").filter(Boolean);
  roleDialogVisible.value = true;
}

async function submitRole() {
  if (!roleForm.code || !roleForm.name) {
    ElMessage.warning("请填写角色编码和角色名称");
    return;
  }

  const payload = {
    code: roleForm.code,
    name: roleForm.name,
    status: roleForm.status,
    remark: roleForm.remark,
    permissions: roleForm.permissions,
    menuKeys: roleForm.menuKeys,
  };

  if (editingRoleId.value) {
    await api.updateRole(editingRoleId.value, payload);
    ElMessage.success("角色已更新");
  } else {
    await api.createRole(payload);
    ElMessage.success("角色已创建");
  }

  roleDialogVisible.value = false;
  await refresh();
}

function openCreateUser() {
  editingUserId.value = "";
  userForm.username = "";
  userForm.password = "";
  userForm.nickname = "";
  userForm.roles = [];
  userForm.permissions = [];
  userForm.status = "active";
  userDialogVisible.value = true;
}

function openEditUser(user: UserAccount) {
  editingUserId.value = user.id;
  userForm.username = user.username;
  userForm.password = "";
  userForm.nickname = user.nickname;
  userForm.roles = user.roles.split(",").filter(Boolean);
  userForm.permissions = user.permissions.split(",").filter(Boolean);
  userForm.status = user.status;
  userDialogVisible.value = true;
}

async function submitUser() {
  if (!userForm.nickname || (!editingUserId.value && (!userForm.username || !userForm.password))) {
    ElMessage.warning("请完善账号信息");
    return;
  }

  if (editingUserId.value) {
    await api.updateUser(editingUserId.value, {
      nickname: userForm.nickname,
      password: userForm.password || undefined,
      roles: userForm.roles,
      permissions: userForm.permissions,
      status: userForm.status,
    });
    ElMessage.success("用户已更新");
  } else {
    await api.createUser({
      username: userForm.username,
      password: userForm.password,
      nickname: userForm.nickname,
      roles: userForm.roles,
      permissions: userForm.permissions,
      status: userForm.status,
    });
    ElMessage.success("用户已创建");
  }

  userDialogVisible.value = false;
  await refresh();
}

onMounted(refresh);
</script>

<template>
  <div class="qg-access">
    <el-row :gutter="16">
      <el-col :span="13">
        <el-card shadow="never">
          <template #header>
            <div class="panel-header">
              <span>角色权限配置</span>
              <el-button type="primary" @click="openCreateRole">新增角色</el-button>
            </div>
          </template>
          <el-table :data="roles" v-loading="loading" border>
            <el-table-column prop="name" label="角色名称" min-width="140" />
            <el-table-column prop="code" label="角色编码" min-width="120" />
            <el-table-column prop="status" label="状态" width="100" />
            <el-table-column label="菜单权限" min-width="200">
              <template #default="{ row }">
                {{ row.menuKeys || "--" }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" @click="openEditRole(row)">编辑</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>

      <el-col :span="11">
        <el-card shadow="never">
          <template #header>
            <div class="panel-header">
              <span>账号分配</span>
              <el-button type="primary" @click="openCreateUser">新增账号</el-button>
            </div>
          </template>
          <el-table :data="users" v-loading="loading" border>
            <el-table-column prop="username" label="账号" min-width="120" />
            <el-table-column prop="nickname" label="昵称" min-width="120" />
            <el-table-column label="角色" min-width="150">
              <template #default="{ row }">
                {{ row.roles || "--" }}
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="90" />
            <el-table-column label="操作" width="120">
              <template #default="{ row }">
                <el-button link type="primary" @click="openEditUser(row)">编辑</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <el-dialog v-model="roleDialogVisible" :title="editingRoleId ? '编辑角色' : '新增角色'" width="760px">
      <el-form label-position="top">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="角色编码">
              <el-input v-model="roleForm.code" :disabled="Boolean(editingRoleId)" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="角色名称">
              <el-input v-model="roleForm.name" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="菜单分配">
          <el-tree
            show-checkbox
            node-key="key"
            :data="catalog.menus"
            :default-checked-keys="roleForm.menuKeys"
            :props="{ label: 'title', children: 'children' }"
            @check="(_, data) => (roleForm.menuKeys = data.checkedKeys as string[])"
          />
        </el-form-item>
        <el-form-item label="按钮权限">
          <el-select v-model="roleForm.permissions" multiple filterable style="width: 100%">
            <el-option v-for="item in catalog.permissions" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="roleForm.remark" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="roleDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitRole">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="userDialogVisible" :title="editingUserId ? '编辑账号' : '新增账号'" width="680px">
      <el-form label-position="top">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="账号">
              <el-input v-model="userForm.username" :disabled="Boolean(editingUserId)" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="editingUserId ? '重置密码' : '密码'">
              <el-input v-model="userForm.password" type="password" show-password />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="昵称">
          <el-input v-model="userForm.nickname" />
        </el-form-item>
        <el-form-item label="角色分配">
          <el-select v-model="userForm.roles" multiple filterable style="width: 100%">
            <el-option v-for="item in roleOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="额外权限">
          <el-select v-model="userForm.permissions" multiple filterable style="width: 100%">
            <el-option v-for="item in catalog.permissions" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="userDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitUser">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.qg-access {
  display: grid;
  gap: 16px;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
</style>
