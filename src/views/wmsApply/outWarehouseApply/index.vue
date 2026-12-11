<template>
	<div class="app-container">
		<el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="68px">
			<el-form-item label="单据号" prop="bizBillId">
				<el-input v-model="queryParams.bizBillId" placeholder="请输入单据号" clearable @keyup.enter="handleQuery" />
			</el-form-item>
			<el-form-item label="客户" prop="customerId">
				<el-select v-model="queryParams.customerId" placeholder="请选择客户" clearable>
					<el-option v-for="c in customerList" :key="c.id" :value="c.id" :label="c.name"></el-option>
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
			<el-form-item label="审核人" prop="auditUser">
				<el-select v-model="queryParams.auditUser" placeholder="请选择审核人" clearable>
					<el-option v-for="u in userList" :value="u.userId" :key="u.userId" :label="u.nickName"></el-option>
				</el-select>
			</el-form-item>
			<el-form-item label="审核日期" style="width: 308px;font-weight: bold;">
				<el-date-picker v-model="daterangeAuditTime" value-format="YYYY-MM-DD" type="daterange"
					range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
			</el-form-item>
			<el-form-item label="合同类型" prop="contractType">
				<el-select v-model="queryParams.contractType" placeholder="请选择合同类型" clearable>
					<el-option v-for="dict in contract_type" :key="dict.value" :label="dict.label"
						:value="dict.value" />
				</el-select>
			</el-form-item>
			<el-form-item label="申请状态" prop="applyStatus">
				<el-select v-model="queryParams.applyStatus" placeholder="请选择申请状态" clearable>
					<el-option v-for="dict in apply_status" :key="dict.value" :label="dict.label" :value="dict.value" />
				</el-select>
			</el-form-item>
			<el-form-item label="审核状态" prop="auditStatus">
				<el-select v-model="queryParams.auditStatus" placeholder="请选择审核状态" clearable>
					<el-option v-for="dict in audit_status" :key="dict.value" :label="dict.label" :value="dict.value" />
				</el-select>
			</el-form-item>
			<el-form-item label="单据状态" prop="billStatus">
				<el-select v-model="queryParams.billStatus" placeholder="请选择单据状态" clearable>
					<el-option v-for="dict in billStatusOptions" :key="dict.value" :value="dict.value"
						:label="dict.label"></el-option>
				</el-select>
			</el-form-item>

			<el-form-item>
				<el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
				<el-button icon="Refresh" @click="resetQuery">重置</el-button>
			</el-form-item>
		</el-form>

		<el-row :gutter="10" class="mb8">
			<el-col :span="1.5">
				<el-button type="primary" plain icon="Plus" @click="handleAdd"
					v-hasPermi="['wmsApply:outWarehouseApply:add']">新增
				</el-button>
			</el-col>
			<el-col :span="1.5">
				<el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate"
					v-hasPermi="['wmsApply:outWarehouseApply:edit']">修改
				</el-button>
			</el-col>
			<el-col :span="1.5">
				<el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete"
					v-hasPermi="['wmsApply:outWarehouseApply:remove']">删除
				</el-button>
			</el-col>
			<el-col :span="1.5">
				<el-button type="warning" plain icon="Download" @click="handleExport"
					v-hasPermi="['wmsApply:outWarehouseApply:export']">导出
				</el-button>
			</el-col>
			<right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
		</el-row>

		<el-table v-loading="loading" :data="outWarehouseApplyList" @selection-change="handleSelectionChange">
			<el-table-column type="selection" width="55" align="center" />
			<el-table-column label="编号" align="center" prop="id" />
			<el-table-column label="单据号" align="center" prop="serialNo" />
			<el-table-column label="状态" align="center" prop="billStatus">
				<template #default="scope">
					<dict-tag :options="billStatus" :value="scope.row.billStatus" />
				</template>
			</el-table-column>

			<el-table-column label="申请人" align="center" prop="applyUserName" />
			<el-table-column label="申请日期" align="center" prop="applyTime" width="180">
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
			<el-table-column label="审核日期" align="center" prop="auditTime" width="180">
				<template #default="scope">
					<span>{{ parseTime(scope.row.auditTime, '{y}-{m}-{d}') }}</span>
				</template>
			</el-table-column>
			<el-table-column label="审核状态" align="center" prop="auditStatus">
				<template #default="scope">
					<dict-tag :options="audit_status" :value="scope.row.auditStatus" />
				</template>
			</el-table-column>

			<el-table-column label="操作" align="center" class-name="small-padding fixed-width">
				<template #default="scope">
					<el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)"
						v-hasPermi="['wmsApply:outWarehouseApply:edit']">修改
					</el-button>
					<el-button v-if="scope.row.applyStatus == '0'" link type="primary" icon="Delete"
						@click="handleDelete(scope.row)" v-hasPermi="['wmsApply:outWarehouseApply:remove']">删除
					</el-button>
				</template>
			</el-table-column>
		</el-table>

		<pagination v-show="total>0" :total="total" v-model:page="queryParams.pageNum"
			v-model:limit="queryParams.pageSize" @pagination="getList" />

		<!-- 添加或修改出库申请对话框 -->
		<el-dialog :title="title" v-model="open" width="1000px" append-to-body>
			<el-form ref="outWarehouseApplyRef" :model="form" :rules="rules" label-width="100px">
				<el-form-item label="流水号" prop="serialNo">
					<el-input v-model="form.serialNo" placeholder="请输入流水号" disabled />
				</el-form-item>
				<el-form-item label="关联单据号" prop="bizBillId">
					<el-input v-model="bizBillNo" placeholder="请选择发货单" readonly>
						<template #append v-if="!isReadonly && form.id == null">
							<el-button @click="openSelectDelivery = true">选择</el-button>
						</template>
					</el-input>
				</el-form-item>
				<el-form-item label="业务类型" prop="bizType">
					<el-select v-model="form.bizType" placeholder="请选择业务类型" style="width: 100%;" :disabled="isReadonly">
						<el-option v-for="dict in bizType" :key="dict.value" :value="dict.value" :label="dict.label">
						</el-option>
					</el-select>
				</el-form-item>
				<el-form-item label="客户" prop="customerName">
					<el-select v-model="form.customerId" placeholder="请输入客户" style="width: 100%;"
						:disabled="isReadonly">
						<el-option v-for="c in customerList" :key="c.id" :value="c.id" :label="c.name"></el-option>
					</el-select>
				</el-form-item>
				<el-form-item label="合同编号" prop="contractNo">
					<el-input v-model="form.contractNo" placeholder="请输入合同编号" disabled />
				</el-form-item>
				<el-form-item label="合同类型" prop="contractType">
					<el-select v-model="form.contractType" placeholder="请选择合同类型" style="width: 100%;" disabled>
						<el-option v-for="dict in contract_type" :key="dict.value" :label="dict.label"
							:value="dict.value"></el-option>
					</el-select>
				</el-form-item>
				<el-form-item label="申请类型" prop="applyType">
					<el-select v-model="form.applyType" placeholder="请选择申请类型" style="width: 100%;" disabled>
						<el-option v-for="dict in wms_apply_type" :key="dict.value" :value="dict.value"
							:label="dict.label"></el-option>
					</el-select>
				</el-form-item>
				<el-form-item label="申请人" prop="applyUserName">
					<el-select v-model="form.applyUserName" placeholder="请选择申请人" style="width: 100%;" disabled>
						<el-option v-for="u in userList" :value="u.userId" :key="u.userId" :label="u.nickName">
						</el-option>
					</el-select>
				</el-form-item>
				<el-form-item label="申请日期" prop="applyTime">
					<el-date-picker clearable v-model="form.applyTime" type="date" value-format="YYYY-MM-DD"
						placeholder="请选择申请日期" style="width: 100%;" disabled>
					</el-date-picker>
				</el-form-item>
				<el-form-item label="申请状态" prop="applyStatus">
					<el-select v-model="form.applyStatus" placeholder="请选择申请状态" style="width: 100%;" disabled>
						<el-option v-for="dict in apply_status" :key="dict.value" :label="dict.label"
							:value="dict.value"></el-option>
					</el-select>
				</el-form-item>
				<el-form-item label="审核人" prop="auditUserName">
					<el-select v-model="form.auditUserName" placeholder="请选择审核人" style="width: 100%;" disabled>
						<el-option v-for="u in userList" :value="u.userId" :key="u.userId" :label="u.nickName">
						</el-option>
					</el-select>
				</el-form-item>
				<el-form-item label="审核日期" prop="auditTime">
					<el-date-picker clearable v-model="form.auditTime" type="date" value-format="YYYY-MM-DD"
						placeholder="请选择审核日期" style="width: 100%;" disabled>
					</el-date-picker>
				</el-form-item>
				<el-form-item label="审核状态" prop="auditStatus">
					<el-select v-model="form.auditStatus" placeholder="请选择审核状态" style="width: 100%;" disabled>
						<el-option v-for="dict in audit_status" :key="dict.value" :label="dict.label"
							:value="dict.value"></el-option>
					</el-select>
				</el-form-item>
				<el-form-item label="审核意见" prop="auditComment">
					<el-input v-model="form.auditComment" placeholder="请输入审核意见 " disabled />
				</el-form-item>
				<el-form-item label="备注" prop="remark">
					<el-input v-model="form.remark" placeholder="请输入备注" disabled />
				</el-form-item>
				<el-form-item label="单据状态" prop="billStatus">
					<el-select v-model="form.billStatus" placeholder="请选择单据状态" style="width: 100%;" disabled>
						<el-option v-for="dict in billStatusOptions" :key="dict.value" :value="dict.value"
							:label="dict.label"></el-option>
					</el-select>
				</el-form-item>
				<el-divider content-position="center">出库申请明细信息</el-divider>
				<el-row :gutter="10" class="mb8">
					<el-col :span="1.5">
						<el-button type="primary" icon="Plus" @click="handleAddWmsOutWarehouseApplyDetail">添加
						</el-button>
					</el-col>
					<el-col :span="1.5">
						<el-button type="danger" icon="Delete" @click="handleDeleteWmsOutWarehouseApplyDetail">删除
						</el-button>
					</el-col>
				</el-row>
				<el-table :data="wmsOutWarehouseApplyDetailList" :row-class-name="rowWmsOutWarehouseApplyDetailIndex"
					@selection-change="handleWmsOutWarehouseApplyDetailSelectionChange"
					ref="wmsOutWarehouseApplyDetail">
					<el-table-column type="selection" width="50" align="center" />
					<el-table-column label="序号" align="center" prop="index" width="50" />
					<el-table-column label="物料" prop="materialName" width="150">
						<template #default="scope">
							<el-input v-model="scope.row.materialName" placeholder="请选择物料">
								<template #append>
									<el-button @click="openMaterialSelect = true;currentDetail=scope.row">选择</el-button>
								</template>
							</el-input>
						</template>
					</el-table-column>
					<el-table-column label="仓库" prop="warehouseId" width="150">
						<template #default="scope">
							<el-select v-model="scope.row.warehouseId" placeholder="请选择仓库">
								<el-option v-for="house in warehouseList" :key="house.id" :value="house.id"
									:label="house.name"></el-option>
							</el-select>
						</template>
					</el-table-column>
					<el-table-column label="库位" prop="whLocationId" width="150">
						<template #default="scope">
							<!-- <el-input v-model="scope.row.whLocationId" placeholder="请输入库位编号" /> -->
							<el-select v-model="scope.row.whLocationId" placeholder="请选择库位">
								<el-option v-for="location in warehouseRegion" :key="location.id" :value="location.id"
									:label="location.name"></el-option>
							</el-select>
						</template>
					</el-table-column>
					<el-table-column label="库区编号" prop="whRegionId" width="150">
						<template #default="scope">
							<!-- <el-input v-model="scope.row.whRegionId" placeholder="请输入库区编号" /> -->
							<el-select v-model="scope.row.whRegionId" placeholder="请选择库区">
								<el-option v-for="region in warehouseLocation" :key="region.id" :value="region.id"
									:label="region.name"></el-option>
							</el-select>
						</template>
					</el-table-column>
					<el-table-column label="发货数量" prop="outQuantity" width="150">
						<template #default="scope">
							<el-input v-model="scope.row.outQuantity" placeholder="请输入发货数量" />
						</template>
					</el-table-column>
					<el-table-column label="序列号" prop="serialNo" width="150">
						<template #default="scope">
							<el-input v-model="scope.row.serialNo" placeholder="请输入序列号" />
						</template>
					</el-table-column>
					<el-table-column label="生产批号" prop="batchNo" width="150">
						<template #default="scope">
							<el-input v-model="scope.row.batchNo" placeholder="请输入生产批号" />
						</template>
					</el-table-column>
					<el-table-column label="生产日期" prop="productDate" width="240">
						<template #default="scope">
							<el-date-picker clearable v-model="scope.row.productDate" type="date"
								value-format="YYYY-MM-DD" placeholder="请选择生产日期">
							</el-date-picker>
						</template>
					</el-table-column>
					<el-table-column label="生产单位" prop="manufacturer" width="150">
						<template #default="scope">
							<el-input v-model="scope.row.manufacturer" placeholder="请输入生产单位" />
						</template>
					</el-table-column>
				</el-table>
			</el-form>
			<template #footer>
				<div class="dialog-footer">
					<template v-if="!isReadonly">
						<el-button type="success" @click="save">保 存</el-button>
						<el-button type="primary" @click="submit">提 交</el-button>
					</template>
					<el-button @click="cancel">取 消</el-button>
				</div>
			</template>
		</el-dialog>

		<MaterialSelect :open="openMaterialSelect" @onCancel="openMaterialSelect = false"
			@onSelected="handleMaterialSelect"></MaterialSelect>

		<DeliverySelect :open="openSelectDelivery" @onCancel="openSelectDelivery = false" :status="'2'"
			@onSelected="handleDeliverySelected"></DeliverySelect>
	</div>
</template>

<script setup name="OutWarehouseApply">
	import DeliverySelect from "@/components/Sale/DeliverySelect.vue"
	import {
		listWarehouse,
		listWarehouseRegion,
		listWareLocation
	} from "@/api/wmsApply/replenishApply"
	import MaterialSelect from "@/components/Material/MaterialSelect.vue"
	import {
		listUser
	} from "@/api/system/user"
	import {
		listCustomer
	} from "@/api/sale/customer.js"
	import {
		listOutWarehouseApply,
		getOutWarehouseApply,
		delOutWarehouseApply,
		addOutWarehouseApply,
		updateOutWarehouseApply,
		exportOutWarehouseApply
	} from "@/api/wmsApply/outWarehouseApply";
	import {
		ElMessageBox
	} from 'element-plus'
	const {
		proxy
	} = getCurrentInstance();



	const isReadonly = ref(false)
	const currentDetail = ref(null)
	const openMaterialSelect = ref(false)

	const billStatus = [{
			value: '0',
			label: '未分拣'
		},
		{
			value: '1',
			label: '已分拣'
		},
		{
			value: '2',
			label: '已盘点'
		},
		{
			value: '3',
			label: '已发货'
		},
	]


	const bizType = [{
			value: '3',
			label: '领料出库'
		},
		{
			value: '4',
			label: '发货出库'
		},
	]

	const billStatusOptions = [{
			value: '0',
			label: '未出库'
		},
		{
			value: '1',
			label: '已出库'
		},
		// {value:'2',label:'已出库'},
		// {value:'3',label:'已出库'}
	]




	const {
		contract_type
	} = proxy.useDict('contract_type')


	const {
		apply_type
	} = proxy.useDict('apply_type')





	const {
		apply_status
	} = proxy.useDict('apply_status')


	const {
		wms_apply_type
	} = proxy.useDict('wms_apply_type')


	const {
		audit_status
	} = proxy.useDict('audit_status')



	const openSelectDelivery = ref(false)
	const bizBillNo = ref('')

	function handleDeliverySelected(rows) {
		const row = rows && rows[0]
		if (row) {
			form.value.bizBillId = row.id
			bizBillNo.value = row.serialNo
		}
		openSelectDelivery.value = false
	}





	const outWarehouseApplyList = ref([]);
	const wmsOutWarehouseApplyDetailList = ref([]);
	const open = ref(false);
	const loading = ref(true);
	const showSearch = ref(true);
	const ids = ref([]);
	const checkedWmsOutWarehouseApplyDetail = ref([]);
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
			bizBillId: null,
			bizType: null,
			customerId: null,
			contractType: null,
			applyUser: null,
			applyTime: null,
			applyStatus: null,
			auditUser: null,
			auditTime: null,
			auditStatus: null,
			billStatus: null
		},
		rules: {}
	});

	const {
		queryParams,
		form,
		rules
	} = toRefs(data);

	/** 查询出库申请列表 */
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
		listOutWarehouseApply(queryParams.value).then(response => {
			outWarehouseApplyList.value = response.rows;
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
			bizBillId: null,
			bizType: null,
			customerId: null,
			contractId: null,
			contractType: null,
			applyType: null,
			applyUser: null,
			applyTime: null,
			applyStatus: null,
			auditUser: null,
			auditTime: null,
			auditStatus: null,
			auditComment: null,
			remark: null,
			billStatus: null
		};
		wmsOutWarehouseApplyDetailList.value = [];
		proxy.resetForm("outWarehouseApplyRef");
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
		isReadonly.value = false;
		open.value = true;
		title.value = "添加出库申请";
	}

	/** 修改按钮操作 */
	function handleUpdate(row) {
		reset();
		const _id = row.id || ids.value
		getOutWarehouseApply(_id).then(response => {
			form.value = response.data;
			wmsOutWarehouseApplyDetailList.value = response.data.wmsOutWarehouseApplyDetailList;
			isReadonly.value = response.data.applyStatus == '1' || response.data.applyStatus == '2'
			open.value = true;
			title.value = "修改出库申请";
		});
	}

	function submitForm() {
		proxy.$refs["outWarehouseApplyRef"].validate(valid => {
			if (valid) {
				form.value.wmsOutWarehouseApplyDetailList = wmsOutWarehouseApplyDetailList.value;
				if (form.value.id != null) {
					updateOutWarehouseApply(form.value).then(response => {
						proxy.$modal.msgSuccess("修改成功");
						open.value = false;
						getList();
					});
				} else {
					addOutWarehouseApply(form.value).then(response => {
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


		ElMessageBox.confirm('是否确认删除出库申请编号为"' + _ids + '"的数据项？', "警告", {
			confirmButtonText: "确定",
			cancelButtonText: "取消",
			type: "warning"
		}).then(function() {
			return delOutWarehouseApply(_ids);
		}).then(() => {
			getList();
			proxy.$modal.msgSuccess("删除成功");
		}).catch(() => {});
	}

	/** 出库申请明细序号 */
	function rowWmsOutWarehouseApplyDetailIndex({
		row,
		rowIndex
	}) {
		row.index = rowIndex + 1;
	}

	/** 出库申请明细添加按钮操作 */
	function handleAddWmsOutWarehouseApplyDetail() {
		let obj = {};
		obj.materialId = "";
		obj.warehouseId = "";
		obj.whLocationId = "";
		obj.whRegionId = "";
		obj.outQuantity = "";
		obj.serialNo = "";
		obj.batchNo = "";
		obj.productDate = "";
		obj.manufacturer = "";
		wmsOutWarehouseApplyDetailList.value.push(obj);
	}

	/** 出库申请明细删除按钮操作 */
	function handleDeleteWmsOutWarehouseApplyDetail() {
		if (checkedWmsOutWarehouseApplyDetail.value.length == 0) {
			proxy.$modal.msgError("请先选择要删除的出库申请明细数据");
		} else {
			const wmsOutWarehouseApplyDetails = wmsOutWarehouseApplyDetailList.value;
			const checkedWmsOutWarehouseApplyDetails = checkedWmsOutWarehouseApplyDetail.value;
			wmsOutWarehouseApplyDetailList.value = wmsOutWarehouseApplyDetails.filter(function(item) {
				return checkedWmsOutWarehouseApplyDetails.indexOf(item.index) == -1
			});
		}
	}

	/** 复选框选中数据 */
	function handleWmsOutWarehouseApplyDetailSelectionChange(selection) {
		checkedWmsOutWarehouseApplyDetail.value = selection.map(item => item.index)
	}

	/** 导出按钮操作 */
	function handleExport() {
		ElMessageBox.confirm('是否确认导出所有出库申请数据项?', "警告", {
			confirmButtonText: "确定",
			cancelButtonText: "取消",
			type: "warning"
		}).then(function() {
			return exportOutWarehouseApply(val).then(res => {
				proxy.download(res.msg);
			});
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

	const userList = ref([])

	function getUserList() {
		listUser({
			pageNum: 1,
			pageSize: 999
		}).then(res => {
			userList.value = res.rows;
		})
	}

	function handleMaterialSelect(rows) {
		// console.log(rows)
		const row = rows[0]
		currentDetail.value.materialId = row.id;
		currentDetail.value.materialName = row.name;
		openMaterialSelect.value = false;
	}

	const warehouseList = ref([])
	const warehouseRegion = ref([])
	const warehouseLocation = ref([])

	function getWarehouseList() {
		listWarehouse().then(res => {
			warehouseList.value = res.data;
		})
	}

	function getWarehouseRegion() {
		listWarehouseRegion().then(res => {
			warehouseRegion.value = res.data;
		})
	}

	function getWarehouseLocation() {
		listWareLocation().then(res => {
			warehouseLocation.value = res.data;
		})
	}

	function save() {
		form.value.applyStatus = '0';
		submitForm();
	}

	function submit() {
		form.value.applyStatus = '1';
		submitForm();
	}

	getWarehouseList();
	getWarehouseRegion();
	getWarehouseLocation();
	getCustomerList();
	getUserList();
	getList();
</script>
