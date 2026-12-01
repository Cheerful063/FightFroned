<template>
	<div class="app-container">
		<el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="100px">
			<el-form-item label="单据号" prop="serialNo">
				<el-input v-model="queryParams.serialNo" placeholder="请输入单据号" clearable @keyup.enter="handleQuery" />
			</el-form-item>
			<el-form-item label="出库单号" prop="outWarehouseNo">
				<el-input v-model="queryParams.outWarehouseNo" placeholder="请输入出库单号" clearable
					@keyup.enter="handleQuery" />
			</el-form-item>
			<el-form-item label="发货单号" prop="saleDeliveryNo">
				<el-input v-model="queryParams.saleDeliveryNo" placeholder="请输入发货单流水号" clearable
					@keyup.enter="handleQuery" />
			</el-form-item>
			<el-form-item label="客户" prop="customerId">
				<el-select v-model="queryParams.customerId" placeholder="请选择客户" clearable>
					<el-option v-for="c in customerList" :key="c.id" :label="c.name" :value="c.id"></el-option>
				</el-select>
			</el-form-item>
			<el-form-item label="申请人" prop="applyUser">
				<el-select v-model="queryParams.applyUser" placeholder="请选择申请人" clearable>
					<el-option v-for="u in userList" :key="u.userId" :value="u.userId" :label="u.nickName"></el-option>
				</el-select>
			</el-form-item>
			<el-form-item label="申请日期" style="width: 308px;font-weight: bold;">
				<el-date-picker v-model="daterangeApplyTime" value-format="YYYY-MM-DD" type="daterange"
					range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
			</el-form-item>
			<el-form-item label="申请状态" prop="applyStatus">
				<el-select v-model="queryParams.applyStatus" placeholder="请选择申请状态" clearable>
					<el-option v-for="dict in apply_status" :key="dict.value" :label="dict.label" :value="dict.value" />
				</el-select>
			</el-form-item>
			<el-form-item label="审核人" prop="auditUser">
				<el-select v-model="queryParams.auditUser" placeholder="请选择审核人" clearable>
					<el-option v-for="u in userList" :key="u.userId" :value="u.userId" :label="u.nickName"></el-option>
				</el-select>
			</el-form-item>
			<el-form-item label="审核日期" style="width: 308px;font-weight: bold;">
				<el-date-picker v-model="daterangeAuditTime" value-format="YYYY-MM-DD" type="daterange"
					range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
			</el-form-item>
			<el-form-item label="审核状态" prop="auditStatus">
				<el-select v-model="queryParams.auditStatus" placeholder="请选择审核状态" clearable>
					<el-option v-for="dict in audit_status" :key="dict.value" :label="dict.label" :value="dict.value" />
				</el-select>
			</el-form-item>
			<el-form-item>
				<el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
				<el-button icon="Refresh" @click="resetQuery">重置</el-button>
			</el-form-item>
		</el-form>

<!-- 		<el-row :gutter="10" class="mb8">
			<el-col :span="1.5">
				<el-button type="primary" plain icon="Plus" @click="handleAdd"
					v-hasPermi="['transportApply:carrierApply:add']">新增
				</el-button>
			</el-col>
			<el-col :span="1.5">
				<el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate"
					v-hasPermi="['transportApply:carrierApply:edit']">修改
				</el-button>
			</el-col>
			<el-col :span="1.5">
				<el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete"
					v-hasPermi="['transportApply:carrierApply:remove']">删除
				</el-button>
			</el-col>
			<el-col :span="1.5">
				<el-button type="warning" plain icon="Download" @click="handleExport"
					v-hasPermi="['transportApply:carrierApply:export']">导出
				</el-button>
			</el-col>
			<right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
		</el-row>
 -->
		<el-table v-loading="loading" :data="carrierApplyList" @selection-change="handleSelectionChange">
			<el-table-column type="selection" width="55" align="center" />
			<el-table-column label="编号" align="center" prop="id" />
			<el-table-column label="单据号" align="center" prop="serialNo" />
			<el-table-column label="出库单号" align="center" prop="outWarehouseNo" />
			<el-table-column label="客户" align="center" prop="customerName" />
			<el-table-column label="收货地址" align="center" prop="shippingAddress" />
			<el-table-column label="联系人" align="center" prop="contact" />
			<el-table-column label="联系电话" align="center" prop="contactTel" />
			<el-table-column label="承运人" align="center" prop="carrierUserName" />
			<el-table-column label="交货日期" align="center" prop="deliveryDate" >
				<template #default="scope">
					<span>{{ parseTime(scope.row.deliveryDate, '{y}-{m}-{d}') }}</span>
				</template>
			</el-table-column>
			<el-table-column label="运输距离" align="center" prop="distance" />
			<el-table-column label="申请人" align="center" prop="applyUserName" />
			<el-table-column label="申请日期" align="center" prop="applyTime" >
				<template #default="scope">
					<span>{{ parseTime(scope.row.applyTime, '{y}-{m}-{d}') }}</span>
				</template>
			</el-table-column>
			<el-table-column label="申请状态" align="center" prop="applyStatus">
				<template #default="scope">
					<dict-tag :options="apply_status" :value="scope.row.applyStatus" />
				</template>
			</el-table-column>
			<el-table-column label="审核人" align="center" prop="auditUserName" />
			<el-table-column label="审核日期" align="center" prop="auditTime" >
				<template #default="scope">
					<span>{{ parseTime(scope.row.auditTime, '{y}-{m}-{d}') }}</span>
				</template>
			</el-table-column>
			<el-table-column label="审核状态" align="center" prop="auditStatus">
				<template #default="scope">
					<dict-tag :options="audit_status" :value="scope.row.auditStatus" />
				</template>
			</el-table-column>
			<el-table-column label="操作" align="center" width="140px" class-name="small-padding fixed-width">
				<template #default="scope">
					<el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)"
						v-hasPermi="['transportApply:carrierApply:edit']">修改
					</el-button>
					<el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)"
						v-hasPermi="['transportApply:carrierApply:remove']">删除
					</el-button>
				</template>
			</el-table-column>
		</el-table>

		<pagination v-show="total>0" :total="total" v-model:page="queryParams.pageNum"
			v-model:limit="queryParams.pageSize" @pagination="getList" />

		<!-- 添加或修改产品承运申请对话框 -->
		<el-dialog :title="title" v-model="open" width="1000px" append-to-body>
			<el-form ref="carrierApplyRef" :model="form" :rules="rules" label-width="80px">
				<el-form-item label="单据号" prop="serialNo">
					<el-input v-model="form.serialNo" placeholder="请输入单据号" readonly="" />
				</el-form-item>
				<el-form-item label="出库单号" prop="outWarehouseNo">
					<el-input v-model="form.outWarehouseNo" placeholder="请输入出库单号" readonly="" />
				</el-form-item>
				<el-form-item label="发货单号" prop="saleDeliveryNo">
					<el-input v-model="form.saleDeliveryNo" placeholder="请输入发货单流水号" />
				</el-form-item>
				<el-form-item label="客户" prop="customerId">
					<el-select v-model="form.customerId" placeholder="请选择客户">
						<el-option v-for="c in customerList" :key="c.id" :label="c.name" :value="c.id"></el-option>
					</el-select>
				</el-form-item>
				<el-form-item label="交货日期" prop="deliveryDate">
					<el-date-picker clearable v-model="form.deliveryDate" type="date" value-format="YYYY-MM-DD"
						placeholder="请选择交货日期">
					</el-date-picker>
				</el-form-item>
				<el-form-item label="收货地址" prop="shippingAddress">
					<el-input v-model="form.shippingAddress" placeholder="请输入收货地址" />
				</el-form-item>
				<el-form-item label="联系人" prop="contact">
					<el-input v-model="form.contact" placeholder="请输入联系人" />
				</el-form-item>
				<el-form-item label="联系电话" prop="contactTel">
					<el-input v-model="form.contactTel" placeholder="请输入联系电话" />
				</el-form-item>
				<el-form-item label="承运人" prop="carrierUser">
					<el-select v-model="form.carrierUser" placeholder="请选择承运人" clearable filterable>
						<el-option v-for="u in userList" :key="u.userId" :label="u.nickName"
							:value="u.userId.toString()"></el-option>
					</el-select>
				</el-form-item>
				<el-form-item label="运输距离" prop="distance">
					<el-input v-model="form.distance" placeholder="请输入运输距离" />
				</el-form-item>
				<el-form-item label="申请人" prop="applyUserName">
					<el-input v-model="form.applyUserName" readonly=""></el-input>
				</el-form-item>
				<el-form-item label="申请日期" prop="applyTime">
					<el-date-picker clearable v-model="form.applyTime" type="date" value-format="YYYY-MM-DD"
						placeholder="请选择申请日期">
					</el-date-picker>
				</el-form-item>
				<el-form-item label="申请状态" prop="applyStatus">
					<el-select v-model="form.applyStatus" placeholder="请选择申请状态" disabled="">
						<el-option v-for="dict in apply_status" :key="dict.value" :label="dict.label"
							:value="dict.value"></el-option>
					</el-select>
				</el-form-item>
				<el-form-item label="审核人" prop="auditUserName">
					<el-input v-model="form.auditUserName" readonly=""></el-input>
				</el-form-item>
				<el-form-item label="审核日期" prop="auditTime">
					<el-date-picker clearable v-model="form.auditTime" type="date" value-format="YYYY-MM-DD"
						placeholder="请选择审核日期" readonly="">
					</el-date-picker>
				</el-form-item>
				<el-form-item label="审核状态" prop="auditStatus">
					<el-select v-model="form.auditStatus" placeholder="请选择审核状态" disabled="">
						<el-option v-for="dict in audit_status" :key="dict.value" :label="dict.label"
							:value="dict.value"></el-option>
					</el-select>
				</el-form-item>
				<el-form-item label="备注" prop="remark">
					<el-input v-model="form.remark" placeholder="请输入备注" />
				</el-form-item>
				<el-form-item label="审核意见" prop="auditComment">
					<el-input v-model="form.auditComment" placeholder="请输入审核意见" />
				</el-form-item>
				<el-divider content-position="center">产品承运申请明细信息</el-divider>
				<el-row :gutter="10" class="mb8">
					<el-col :span="1.5">
						<el-button type="primary" icon="Plus" @click="handleAddWmsCarrierApplyDetail">添加</el-button>
					</el-col>
					<el-col :span="1.5">
						<el-button type="danger" icon="Delete" @click="handleDeleteWmsCarrierApplyDetail">删除</el-button>
					</el-col>
				</el-row>
				<el-table :data="wmsCarrierApplyDetailList" :row-class-name="rowWmsCarrierApplyDetailIndex"
					@selection-change="handleWmsCarrierApplyDetailSelectionChange" ref="wmsCarrierApplyDetail">
					<el-table-column type="selection" width="50" align="center" />
					<el-table-column label="序号" align="center" prop="index" width="50" />
					<el-table-column label="物料" prop="materialName" width="150">
						<template #default="scope">
							<el-input v-model="scope.row.materialName" placeholder="请选择物料" readonly>
								<template #append>
									<el-button @click="openMaterialSelect = true;currentDetail = scope.row">选择
									</el-button>
								</template>
							</el-input>
						</template>
					</el-table-column>
					<el-table-column label="生产批号" prop="batchNo" width="150">
						<template #default="scope">
							<el-input v-model="scope.row.batchNo" placeholder="请输入生产批号" />
						</template>
					</el-table-column>
					<el-table-column label="仓库" prop="warehouseName" width="150">
						<template #default="scope">
							<el-input v-model="scope.row.warehouseName" placeholder="请输入仓库编号" />
						</template>
					</el-table-column>
					<el-table-column label="库区" prop="regionName" width="150">
						<template #default="scope">
							<el-input v-model="scope.row.regionName" placeholder="请输入库区编号" />
						</template>
					</el-table-column>
					<el-table-column label="库位编号" prop="locationName" width="150">
						<template #default="scope">
							<el-input v-model="scope.row.locationName" placeholder="请输入库位编号" />
						</template>
					</el-table-column>
					<el-table-column label="发货数量" prop="deliveryQuantity" width="150">
						<template #default="scope">
							<el-input v-model="scope.row.deliveryQuantity" placeholder="请输入发货数量" />
						</template>
					</el-table-column>
				</el-table>
			</el-form>
			<template #footer>
				<div class="dialog-footer">
					<el-button type="primary" @click="submitForm">确 定</el-button>
					<el-button @click="cancel">取 消</el-button>
				</div>
			</template>
		</el-dialog>

		<MaterialSelect :open="openMaterialSelect" @onCancel="openMaterialSelect = false"
			@onSelected="handleMaterialSelected"></MaterialSelect>

	</div>
</template>

<script setup name="CarrierApply">
	import MaterialSelect from "@/components/Material/MaterialSelect"
	import {
		listUser
	} from "@/api/system/user"
	import {
		listCustomer
	} from "@/api/sale/customer"
	import {
		listCarrierApply,
		getCarrierApply,
		delCarrierApply,
		addCarrierApply,
		updateCarrierApply,
		exportCarrierApply
	} from "@/api/transportApply/carrierApply";
	import {
		ElMessageBox
	} from 'element-plus'
	const {
		proxy
	} = getCurrentInstance();











	const {
		apply_status
	} = proxy.useDict('apply_status')






	const {
		audit_status
	} = proxy.useDict('audit_status')


























	const currentDetail = ref({})
	const openMaterialSelect = ref(false);
	const carrierApplyList = ref([]);
	const wmsCarrierApplyDetailList = ref([]);
	const open = ref(false);
	const loading = ref(true);
	const showSearch = ref(true);
	const ids = ref([]);
	const checkedWmsCarrierApplyDetail = ref([]);
	const single = ref(true);
	const multiple = ref(true);
	const total = ref(0);
	const title = ref("");
	const daterangeApplyTime = ref([]);
	const daterangeAuditTime = ref([]);
	const data = reactive({
		form: {},
		queryParams: {
			pageNum: 1,
			pageSize: 10,
			serialNo: null,
			customerId: null,
			applyUser: null,
			applyTime: null,
			applyStatus: null,
			auditUser: null,
			auditTime: null,
			auditStatus: null,
			outWarehouseNo: null,
			saleDeliveryNo: null,
		},
		rules: {
			customerId: [{
				required: true,
				message: "客户不能为空",
				trigger: "blur"
			}],
			shippingAddress: [{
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
			carrierUser: [{
				required: true,
				message: "承运人不能为空",
				trigger: "change"
			}],
		}
	});

	const {
		queryParams,
		form,
		rules
	} = toRefs(data);

	/** 查询产品承运申请列表 */
	function getList() {
		loading.value = true;
		queryParams.value.params = {};
		if (null != daterangeApplyTime && '' != daterangeApplyTime) {
			queryParams.value.params["beginApplyTime"] = daterangeApplyTime.value[0];
			queryParams.value.params["endApplyTime"] = daterangeApplyTime.value[1];
		}
		if (null != daterangeAuditTime && '' != daterangeAuditTime) {
			queryParams.value.params["beginAuditTime"] = daterangeAuditTime.value[0];
			queryParams.value.params["endAuditTime"] = daterangeAuditTime.value[1];
		}
		listCarrierApply(queryParams.value).then(response => {
			carrierApplyList.value = response.rows;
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
			serialNo: null,
			customerId: null,
			applyUser: null,
			applyTime: null,
			applyStatus: null,
			auditUser: null,
			auditTime: null,
			auditStatus: null,
			outWarehouseId: null,
			outWarehouseNo: null,
			saleDeliveryId: null,
			saleDeliveryNo: null,
			shippingAddress: null,
			contact: null,
			contactTel: null,
			carrierUser: null,
			distance: null,
			remark: null,
			auditComment: null,
			deliveryDate: null
		};
		wmsCarrierApplyDetailList.value = [];
		proxy.resetForm("carrierApplyRef");
	}

	/** 搜索按钮操作 */
	function handleQuery() {
		queryParams.value.pageNum = 1;
		getList();
	}

	/** 重置按钮操作 */
	function resetQuery() {
		daterangeApplyTime.value = [];
		daterangeAuditTime.value = [];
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
		title.value = "添加产品承运申请";
	}

	/** 修改按钮操作 */
	function handleUpdate(row) {
		reset();
		const _id = row.id || ids.value
		getCarrierApply(_id).then(response => {
			form.value = response.data;
			wmsCarrierApplyDetailList.value = response.data.wmsCarrierApplyDetailList;
			open.value = true;
			title.value = "修改产品承运申请";
		});
	}

	function submitForm() {
		proxy.$refs["carrierApplyRef"].validate(valid => {
			if (valid) {
				form.value.wmsCarrierApplyDetailList = wmsCarrierApplyDetailList.value;
				if (form.value.id != null) {
					updateCarrierApply(form.value).then(response => {
						proxy.$modal.msgSuccess("修改成功");
						open.value = false;
						getList();
					});
				} else {
					addCarrierApply(form.value).then(response => {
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
		proxy.$modal.confirm('是否确认删除产品承运申请编号为"' + _ids + '"的数据项？').then(function() {
			return delCarrierApply(_ids);
		}).then(() => {
			getList();
			proxy.$modal.msgSuccess("删除成功");
		}).catch(() => {});
	}

	/** 产品承运申请明细序号 */
	function rowWmsCarrierApplyDetailIndex({
		row,
		rowIndex
	}) {
		row.index = rowIndex + 1;
	}

	/** 产品承运申请明细添加按钮操作 */
	function handleAddWmsCarrierApplyDetail() {
		let obj = {};
		obj.materialId = "";
		obj.batchNo = "";
		obj.warehouseId = "";
		obj.whRegionId = "";
		obj.whLocationId = "";
		obj.deliveryQuantity = "";
		wmsCarrierApplyDetailList.value.push(obj);
	}

	/** 产品承运申请明细删除按钮操作 */
	function handleDeleteWmsCarrierApplyDetail() {
		if (checkedWmsCarrierApplyDetail.value.length == 0) {
			proxy.$modal.msgError("请先选择要删除的产品承运申请明细数据");
		} else {
			const wmsCarrierApplyDetails = wmsCarrierApplyDetailList.value;
			const checkedWmsCarrierApplyDetails = checkedWmsCarrierApplyDetail.value;
			wmsCarrierApplyDetailList.value = wmsCarrierApplyDetails.filter(function(item) {
				return checkedWmsCarrierApplyDetails.indexOf(item.index) == -1
			});
		}
	}

	/** 复选框选中数据 */
	function handleWmsCarrierApplyDetailSelectionChange(selection) {
		checkedWmsCarrierApplyDetail.value = selection.map(item => item.index)
	}

	/** 导出按钮操作 */
	function handleExport() {
		ElMessageBox.confirm('是否确认导出所有产品承运申请数据项?', "警告", {
			confirmButtonText: "确定",
			cancelButtonText: "取消",
			type: "warning"
		}).then(function() {
			return exportCarrierApply(val).then(res => {
				proxy.download(res.msg);
			});
		})
	}

	const userList = ref([])

	function getUserList() {
		listUser({
			pageNum: 1,
			pageSize: 999
		}).then(res => {
			userList.value = res.rows;
		})
	}

	const customerList = ref([])

	function getCustomerList() {
		listCustomer({
			pageNum: 1,
			pageSize: 999
		}).then(res => {
			customerList.value = res.rows;
		})
	}

	function handleMaterialSelected(rows) {
		const row = rows[0];
		currentDetail.value.materialId = row.id;
		currentDetail.value.materialName = row.name;
		currentDetail.value.materialModel = row.model;
		currentDetail.value.materialSpec = row.specification;
		currentDetail.value.materialUnit = row.unit;
		openMaterialSelect.value = false;
	}


	getUserList();
	getCustomerList();
	getList();
</script>
