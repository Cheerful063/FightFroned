<template>
	<div class="app-container">
		<el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="100px">
			<el-form-item label="发货编号" prop="deliveryNo">
				<el-input v-model="queryParams.deliveryNo" placeholder="请输入发货编号" clearable @keyup.enter="handleQuery" />
			</el-form-item>
			<el-form-item label="合同编号" prop="contractNo">
				<el-input v-model="queryParams.contractNo" placeholder="请输入合同编号" clearable @keyup.enter="handleQuery" />
			</el-form-item>
			<el-form-item label="客户" prop="customerId">
				<el-select v-model="queryParams.customerId" placeholder="请选择客户" clearable>
					<el-option v-for="c in customerList" :key="c.id" :label="c.name" :value="c.id"></el-option>
				</el-select>
			</el-form-item>

			<el-form-item label="交货日期" prop="deliveryDate">
				<el-date-picker clearable v-model="queryParams.deliveryDate" type="date" value-format="YYYY-MM-DD"
					placeholder="请选择交货日期">
				</el-date-picker>
			</el-form-item>
			<el-form-item label="出库状态" prop="status">
				<el-select v-model="queryParams.status" placeholder="请选择出库状态" clearable>
					<el-option v-for="dict in scm_out_warehouse_status" :key="dict.value" :label="dict.label"
						:value="dict.value" />
				</el-select>
			</el-form-item>
			<el-form-item label="创建时间" prop="createTime">
				<el-date-picker clearable v-model="queryParams.createTime" type="date" value-format="YYYY-MM-DD"
					placeholder="请选择创建时间">
				</el-date-picker>
			</el-form-item>
			<el-form-item>
				<el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
				<el-button icon="Refresh" @click="resetQuery">重置</el-button>
			</el-form-item>
		</el-form>

		<el-table v-loading="loading" :data="deliveryList" >
			
			<el-table-column label="编号" align="center" prop="id" />
			<el-table-column label="发货编号" align="center" prop="deliveryNo" />
			<el-table-column label="合同编号" align="center" prop="contractNo" />
			<el-table-column label="客户名称" align="center" prop="customerName" />
			<el-table-column label="送货方式" align="center" prop="deliveryType">
				<template #default="scope">
					<dict-tag :options="scm_delivery_type" :value="scope.row.deliveryType" />
				</template>
			</el-table-column>
			<el-table-column label="交货日期" align="center" prop="deliveryDate" width="180">
				<template #default="scope">
					<span>{{ parseTime(scope.row.deliveryDate, '{y}-{m}-{d}') }}</span>
				</template>
			</el-table-column>
			<el-table-column label="收货地址" align="center" prop="address" />
			<el-table-column label="联系人" align="center" prop="contact" />
			<el-table-column label="联系电话" align="center" prop="contactTel" />
			<el-table-column label="出库状态" align="center" prop="status">
				<template #default="scope">
					<dict-tag :options="scm_out_warehouse_status" :value="scope.row.status" />
				</template>
			</el-table-column>
			<el-table-column label="创建时间" align="center" prop="createTime" width="180">
				<template #default="scope">
					<span>{{ parseTime(scope.row.createTime, '{y}-{m}-{d}') }}</span>
				</template>
			</el-table-column>
			<el-table-column label="操作" align="center" class-name="small-padding fixed-width">
				<template #default="scope">
					<el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)"
						v-hasPermi="['sale:delivery:edit']">修改
					</el-button>
					<el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)"
						v-hasPermi="['sale:delivery:remove']">删除
					</el-button>
				</template>
			</el-table-column>
		</el-table>

		<pagination v-show="total>0" :total="total" v-model:page="queryParams.pageNum"
			v-model:limit="queryParams.pageSize" @pagination="getList" />

		<!-- 添加或修改销售发货单对话框 -->
		<el-dialog :title="title" v-model="open" width="1000px" append-to-body>
			<el-form ref="deliveryRef" :model="form" :rules="rules" label-width="80px">
				<el-form-item label="发货编号" prop="deliveryNo">
					<el-input v-model="form.deliveryNo" placeholder="请输入发货编号" disabled />
				</el-form-item>
				<el-form-item label="合同编号" prop="contractNo">
					<el-input v-model="form.contractNo" placeholder="请输入合同编号" disabled />
				</el-form-item>
				<el-form-item label="客户" prop="customerId">
					<el-select v-model="form.customerId" placeholder="请选择客户" disabled>
						<el-option v-for="c in customerList" :value="c.id" :label="c.name" :key="c.id"></el-option>
					</el-select>
				</el-form-item>
				<el-form-item label="送货方式" prop="deliveryType">
					<el-select v-model="form.deliveryType" placeholder="请选择送货方式">
						<el-option v-for="dict in scm_delivery_type" :key="dict.value" :label="dict.label"
							:value="dict.value"></el-option>
					</el-select>
				</el-form-item>
				<el-form-item label="交货日期" prop="deliveryDate">
					<el-date-picker clearable v-model="form.deliveryDate" type="date" value-format="YYYY-MM-DD"
						placeholder="请选择交货日期">
					</el-date-picker>
				</el-form-item>
				<el-form-item label="收货地址" prop="address">
					<el-input v-model="form.address" placeholder="请输入收货地址" />
				</el-form-item>
				<el-form-item label="联系人" prop="contact">
					<el-input v-model="form.contact" placeholder="请输入联系人" />
				</el-form-item>
				<el-form-item label="联系电话" prop="contactTel">
					<el-input v-model="form.contactTel" placeholder="请输入联系电话" />
				</el-form-item>
				<el-form-item label="出库状态" prop="status">
					<el-select v-model="form.status" placeholder="请选择出库状态" disabled>
						<el-option v-for="dict in scm_out_warehouse_status" :key="dict.value" :label="dict.label"
							:value="dict.value"></el-option>
					</el-select>
				</el-form-item>
				<el-form-item label="备注" prop="remark">
					<el-input v-model="form.remark" placeholder="请输入备注" />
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

<script setup name="Delivery">
	import { listCustomer } from "@/api/sale/customer"
	import {
		listDelivery,
		getDelivery,
		delDelivery,
		addDelivery,
		updateDelivery,
		exportDelivery
	} from "@/api/sale/delivery";
	import {
		ElMessageBox
	} from 'element-plus'
	const {
		proxy
	} = getCurrentInstance();











	const {
		scm_delivery_type
	} = proxy.useDict('scm_delivery_type')










	const {
		scm_out_warehouse_status
	} = proxy.useDict('scm_out_warehouse_status')









	const deliveryList = ref([]);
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
			deliveryNo: null,
			contractNo: null,
			customerId: null,
			deliveryDate: null,
			status: null,
			createTime: null
		},
		rules: {
			deliveryType: [{
				required: true,
				message: "送货方式不能为空",
				trigger: "change"
			}],
			deliveryDate: [{
				required: true,
				message: "交货日期不能为空",
				trigger: "blur"
			}],
			address: [{
				required: true,
				message: "收货地址不能为空",
				trigger: "blur"
			}],
			contact: [{
				required: true,
				message: "联系人不能为空",
				trigger: "blur"
			}],
			contactTel: [{
				required: true,
				message: "联系电话不能为空",
				trigger: "blur"
			}],
		}
	});

	const {
		queryParams,
		form,
		rules
	} = toRefs(data);

	/** 查询销售发货单列表 */
	function getList() {
		loading.value = true;
		listDelivery(queryParams.value).then(response => {
			deliveryList.value = response.rows;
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
			id: null,
			deliveryNo: null,
			contractId: null,
			contractNo: null,
			customerId: null,
			deliveryType: null,
			deliveryDate: null,
			address: null,
			contact: null,
			contactTel: null,
			status: null,
			remark: null,
			createBy: null,
			createTime: null
		};
		proxy.resetForm("deliveryRef");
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
		title.value = "添加销售发货单";
	}

	/** 修改按钮操作 */
	function handleUpdate(row) {
		reset();
		const _id = row.id || ids.value
		getDelivery(_id).then(response => {
			form.value = response.data;
			open.value = true;
			title.value = "修改销售发货单";
		});
	}

	function submitForm() {
		proxy.$refs["deliveryRef"].validate(valid => {
			if (valid) {
				if (form.value.id != null) {
					updateDelivery(form.value).then(response => {
						proxy.$modal.msgSuccess("修改成功");
						open.value = false;
						getList();
					});
				} else {
					addDelivery(form.value).then(response => {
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
		proxy.$modal.confirm('是否确认删除销售发货单编号为"' + _ids + '"的数据项？').then(function() {
			return delDelivery(_ids);
		}).then(() => {
			getList();
			proxy.$modal.msgSuccess("删除成功");
		}).catch(() => {});
	}

	/** 导出按钮操作 */
	function handleExport() {
		ElMessageBox.confirm('是否确认导出所有销售发货单数据项?', "警告", {
			confirmButtonText: "确定",
			cancelButtonText: "取消",
			type: "warning"
		}).then(function() {
			return exportDelivery(val).then(res => {
				proxy.download(res.msg);
			});
		})
	}
	
	const customerList = ref([])
	function getCustomerList(){
		listCustomer({pageNum:1,pageSize:999}).then(res => {
			customerList.value = res.rows;
		})
	}
	getCustomerList();
	getList();
</script>
