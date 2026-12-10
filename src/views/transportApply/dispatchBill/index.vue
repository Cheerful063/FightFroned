<template>
<div class="app-container">
  <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="68px">
                                                                                          <el-form-item label="流水号" prop="serialNo">
                  <el-input
                      v-model="queryParams.serialNo"
                      placeholder="请输入流水号"
                      clearable
                      @keyup.enter="handleQuery"
                  />
                </el-form-item>
                                                                                                  <el-form-item label="承运单id" prop="carrierApplyId">
                  <el-input
                      v-model="queryParams.carrierApplyId"
                      placeholder="请输入承运单id"
                      clearable
                      @keyup.enter="handleQuery"
                  />
                </el-form-item>
                                                                                                  <el-form-item label="出库单id" prop="outWarehouseId">
                  <el-input
                      v-model="queryParams.outWarehouseId"
                      placeholder="请输入出库单id"
                      clearable
                      @keyup.enter="handleQuery"
                  />
                </el-form-item>
                                                                                                  <el-form-item label="销售订单id" prop="saleOrderId">
                  <el-input
                      v-model="queryParams.saleOrderId"
                      placeholder="请输入销售订单id"
                      clearable
                      @keyup.enter="handleQuery"
                  />
                </el-form-item>
                                                  <el-form-item>
      <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
      <el-button icon="Refresh" @click="resetQuery">重置</el-button>
    </el-form-item>
  </el-form>

  <el-row :gutter="10" class="mb8">
    <el-col :span="1.5">
      <el-button
          type="primary"
          plain
          icon="Plus"
          @click="handleAdd"
          v-hasPermi="['transportApply:dispatchBill:add']"
      >新增
      </el-button>
    </el-col>
    <el-col :span="1.5">
      <el-button
          type="success"
          plain
          icon="Edit"
          :disabled="single"
          @click="handleUpdate"
          v-hasPermi="['transportApply:dispatchBill:edit']"
      >修改
      </el-button>
    </el-col>
    <el-col :span="1.5">
      <el-button
          type="danger"
          plain
          icon="Delete"
          :disabled="multiple"
          @click="handleDelete"
          v-hasPermi="['transportApply:dispatchBill:remove']"
      >删除
      </el-button>
    </el-col>
    <el-col :span="1.5">
      <el-button
          type="warning"
          plain
          icon="Download"
          @click="handleExport"
          v-hasPermi="['transportApply:dispatchBill:export']"
      >导出
      </el-button>
    </el-col>
    <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
  </el-row>

  <el-table v-loading="loading" :data="dispatchBillList" @selection-change="handleSelectionChange">
    <el-table-column type="selection" width="55" align="center"/>
                                                <el-table-column label="编号" align="center" prop="id"/>
                                                          <el-table-column label="流水号" align="center" prop="serialNo"/>
                                                          <el-table-column label="承运单id" align="center" prop="carrierApplyId"/>
                                                          <el-table-column label="出库单id" align="center" prop="outWarehouseId"/>
                                                          <el-table-column label="销售订单id" align="center" prop="saleOrderId"/>
                                                          <el-table-column label="备注" align="center" prop="remark"/>
                    <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
      <template #default="scope">
        <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)"
                   v-hasPermi="['transportApply:dispatchBill:edit']">修改
        </el-button>
        <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)"
                   v-hasPermi="['transportApply:dispatchBill:remove']">删除
        </el-button>
      </template>
    </el-table-column>
  </el-table>

  <pagination
      v-show="total>0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
  />

  <!-- 添加或修改车辆调度单对话框 -->
  <el-dialog :title="title" v-model="open" width="1000px" append-to-body>
    <el-form ref="dispatchBillRef" :model="form" :rules="rules" label-width="80px">
                                                                                                                                          <el-form-item label="流水号" prop="serialNo">
                        <el-input v-model="form.serialNo" placeholder="请输入流水号"/>
                      </el-form-item>
                                                                                                                                                                      <el-form-item label="承运单id" prop="carrierApplyId">
                        <el-input v-model="form.carrierApplyId" placeholder="请输入承运单id"/>
                      </el-form-item>
                                                                                                                                                                      <el-form-item label="出库单id" prop="outWarehouseId">
                        <el-input v-model="form.outWarehouseId" placeholder="请输入出库单id"/>
                      </el-form-item>
                                                                                                                                                                      <el-form-item label="销售订单id" prop="saleOrderId">
                        <el-input v-model="form.saleOrderId" placeholder="请输入销售订单id"/>
                      </el-form-item>
                                                                                                                                                                      <el-form-item label="备注" prop="remark">
                        <el-input v-model="form.remark" placeholder="请输入备注"/>
                      </el-form-item>
                                                                    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </template>
  </el-dialog>
                        </div>
</template>

<script setup name="DispatchBill">
  import { listDispatchBill, getDispatchBill, delDispatchBill, addDispatchBill, updateDispatchBill, exportDispatchBill } from "@/api/transportApply/dispatchBill";
  import {  ElMessageBox } from 'element-plus'
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              const {proxy} = getCurrentInstance();

                          

                          

                          

                          

                          

                          

                                                                                                                        
  const dispatchBillList = ref([]);
        const open = ref(false);
  const loading = ref(true);
  const showSearch = ref(true);
  const ids = ref([]);
        const single = ref(true);
  const multiple = ref(true);
  const total = ref(0);
  const title = ref("");
                                                                                                        const data = reactive({
    form: {},
    queryParams: {
      pageNum: 1,
      pageSize: 10,
                                                            serialNo: null,                                                    carrierApplyId: null,                                                    outWarehouseId: null,                                                    saleOrderId: null,                                            },
    rules: {
                                                                                                                                    }
  });

  const {queryParams, form, rules} = toRefs(data);

  /** 查询车辆调度单列表 */
  function getList() {
    loading.value = true;
                                                                                                                                                                                                                listDispatchBill(queryParams.value).then(response => {
            dispatchBillList.value = response.rows;
      total.value = response.total;
      loading.value = false;
    });
  }

  // 取消按钮
  function cancel() {
    open.value = false;
    reset();
  }

  // 表单重置
  function reset() {
    form.value = {
                                        id: null,                                                    serialNo: null,                                                    carrierApplyId: null,                                                    outWarehouseId: null,                                                    saleOrderId: null,                                                    remark: null                        };
          proxy.resetForm("dispatchBillRef");
  }

  /** 搜索按钮操作 */
  function handleQuery() {
    queryParams.value.pageNum = 1;
    getList();
  }

  /** 重置按钮操作 */
  function resetQuery() {
                                                                                                          proxy.resetForm("queryRef");
    handleQuery();
  }

  // 多选框选中数据
  function handleSelectionChange(selection) {
    ids.value = selection.map(item => item.id);
    single.value = selection.length != 1;
    multiple.value = !selection.length;
  }

  /** 新增按钮操作 */
  function handleAdd() {
    reset();
    open.value = true;
    title.value = "添加车辆调度单";
  }

  /** 修改按钮操作 */
  function handleUpdate(row) {
    reset();
    const _id = row.id || ids.value
    getDispatchBill(_id).then(response => {
      form.value = response.data;
                                                                                                                                              open.value = true;
      title.value = "修改车辆调度单";
    });
  }

  function submitForm() {
    proxy.$refs["dispatchBillRef"].validate(valid => {
      if (valid) {
                                                                                                                        if (form.value.id != null) {
          updateDispatchBill(form.value).then(response => {
            proxy.$modal.msgSuccess("修改成功");
            open.value = false;
            getList();
          });
        } else {
          addDispatchBill(form.value).then(response => {
            proxy.$modal.msgSuccess("新增成功");
            open.value = false;
            getList();
          });
        }
      }
    });
  }

  /** 删除按钮操作 */
  function handleDelete(row) {
    const _ids = row.id || ids.value;
    proxy.$modal.confirm('是否确认删除车辆调度单编号为"' + _ids + '"的数据项？').then(function() {
      return delDispatchBill(_ids);
    }).then(() => {
      getList();
      proxy.$modal.msgSuccess("删除成功");
    }).catch(() => {});
  }

    /** 导出按钮操作 */
  function handleExport() {
    ElMessageBox.confirm('是否确认导出所有车辆调度单数据项?', "警告", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    }).then(function () {
      return exportDispatchBill(val).then(res=>{
        proxy.download(res.msg);
      });
    })
  }

  getList();


</script>
