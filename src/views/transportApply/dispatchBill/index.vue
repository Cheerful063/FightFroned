<template>
	<div class="app-container">
		<el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="68px">
			<el-form-item label="单据号" prop="serialNo">
				<el-input v-model="queryParams.serialNo" placeholder="单据号" clearable @keyup.enter="handleQuery" />
			</el-form-item>
			<el-form-item label="承运单号" prop="carrierNo">
				<el-input v-model="queryParams.carrierNo" placeholder="请输入承运单号" clearable
					@keyup.enter="handleQuery" />
			</el-form-item>
			<el-form-item>
				<el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
				<el-button icon="Refresh" @click="resetQuery">重置</el-button>
			</el-form-item>
		</el-form>

		<el-row :gutter="10" class="mb8">
			<el-col :span="1.5">
				<el-button type="primary" plain icon="Plus" @click="handleAdd"
					v-hasPermi="['transportApply:dispatchBill:add']">新建
				</el-button>
			</el-col>
			<el-col :span="1.5">
				<el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate"
					v-hasPermi="['transportApply:dispatchBill:edit']">修改
				</el-button>
			</el-col>
			<el-col :span="1.5">
				<el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete"
					v-hasPermi="['transportApply:dispatchBill:remove']">删除
				</el-button>
			</el-col>
			<el-col :span="1.5">
				<el-button type="warning" plain icon="Download" @click="handleExport"
					v-hasPermi="['transportApply:dispatchBill:export']">导出
				</el-button>
			</el-col>
			<right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
		</el-row>

		<el-table v-loading="loading" :data="dispatchBillList" @selection-change="handleSelectionChange">
			<el-table-column type="selection" width="55" align="center" />
			<el-table-column label="编号" align="center" prop="id" />
			<el-table-column label="单据号" align="center" prop="serialNo" />
			<el-table-column label="承运单号" align="center" prop="carrierNo" />
			<el-table-column label="客户" align="center" prop="customerName" />
			<el-table-column label="交货日期" align="center" prop="deliveryDate" />
			<el-table-column label="收货地址" align="center" prop="address" />
			<el-table-column label="联系人" align="center" prop="contact" />
			<el-table-column label="联系电话" align="center" prop="contactTel" />
			<el-table-column label="承运人" align="center" prop="carrierUserName" />
			<el-table-column label="运输距离" align="center" prop="distance" />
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

		<pagination v-show="total>0" :total="total" v-model:page="queryParams.pageNum"
			v-model:limit="queryParams.pageSize" @pagination="getList" />

		<!-- 添加或修改车辆调度单对话框 -->
		<el-dialog :title="title" v-model="open" width="1000px" append-to-body>
			<el-form ref="dispatchBillRef" :model="form" :rules="rules" label-width="80px">
				<el-form-item label="单据号" prop="serialNo">
					<el-input v-model="form.serialNo" placeholder="保存后自动生成" disabled/>
				</el-form-item>
				<el-form-item label="承运单号" prop="carrierNo">
					<el-input v-model="form.carrierNo" placeholder="请输入承运单号" readonly >
						<template #append>
							<el-button @click="openSelectCarrierBill = true">选择</el-button>
						</template>
					</el-input>
				</el-form-item>
				<el-form-item label="出库单号" prop="outWarehouseNo">
					<el-input v-model="form.outWarehouseNo" placeholder="请输入出库单号" disabled/>
				</el-form-item>
				<el-form-item label="客户" prop="customerName">
					<el-input v-model="form.customerName" placeholder="请输入客户" disabled/>
				</el-form-item>
				<el-form-item label="收货地址" prop="address">
					<el-input v-model="form.address" placeholder="请输入收货地址" disabled/>
				</el-form-item>
				<el-form-item label="联系人" prop="contact">
					<el-input v-model="form.contact" placeholder="请输入联系人" disabled/>
				</el-form-item>
				<el-form-item label="联系电话" prop="contactTel">
					<el-input v-model="form.contactTel" placeholder="请输入联系电话" disabled/>
				</el-form-item>
				<el-form-item label="交货日期" prop="deliveryDate">
					<el-input v-model="form.deliveryDate" placeholder="请输入交货日期" disabled/>
				</el-form-item>
				<el-form-item label="承运人" prop="carrierUserName">
					<el-input v-model="form.carrierUserName" placeholder="请输入承运人" disabled/>
				</el-form-item>
				<el-form-item label="运输距离" prop="distance">
					<el-input v-model="form.distance" placeholder="请输入运输距离" disabled/>
				</el-form-item>
				<el-form-item label="备注" prop="remark">
					<el-input v-model="form.remark" placeholder="请输入备注" />
				</el-form-item>
				<el-divider content-position="center">车辆调度单明细信息</el-divider>
				<el-row :gutter="10" class="mb8">
					<el-col :span="1.5">
						<el-button type="primary" icon="Plus" @click="handleAddWmsDispatchBillDetail">新增</el-button>
					</el-col>
					<el-col :span="1.5">
						<el-button type="danger" icon="Delete" @click="handleDeleteWmsDispatchBillDetail">删除</el-button>
					</el-col>
				</el-row>
				<el-table :data="wmsDispatchBillDetailList" :row-class-name="rowWmsDispatchBillDetailIndex"
					@selection-change="handleWmsDispatchBillDetailSelectionChange" ref="wmsDispatchBillDetail">
					<el-table-column type="selection" width="50" align="center" />
					<el-table-column label="序号" align="center" prop="index"  />
					<el-table-column label="车牌号" prop="plateNo" >
						<template #default="scope">
							<el-input v-model="scope.row.plateNo" placeholder="请输入车牌号" />
						</template>
					</el-table-column>
					<el-table-column label="驾驶员" prop="driver" >
						<template #default="scope">
							<el-input v-model="scope.row.driver" placeholder="请输入驾驶员" />
						</template>
					</el-table-column>
					<el-table-column label="联系电话" prop="contactTel" >
						<template #default="scope">
							<el-input v-model="scope.row.contactTel" placeholder="请输入联系电话" />
						</template>
					</el-table-column>
					<el-table-column label="载重" prop="load" >
						<template #default="scope">
							<el-input v-model="scope.row.load" placeholder="请输入载重" />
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
		
		<SelectCarrierBill :open="openSelectCarrierBill" @onCancel="openSelectCarrierBill=false"
		 @onSelected="handleSelectCarrierBill"></SelectCarrierBill>
	</div>
</template>

<script setup name="DispatchBill">
	import SelectCarrierBill from '@/components/transportApply/SelectCarrierBill.vue'
	import {
		listDispatchBill,
		getDispatchBill,
		delDispatchBill,
		addDispatchBill,
		updateDispatchBill,
		exportDispatchBill
	} from "@/api/transportApply/dispatchBill";
	import {
		ElMessageBox
	} from 'element-plus'
	const {
		proxy
	} = getCurrentInstance();













	const openSelectCarrierBill = ref(false)
	const dispatchBillList = ref([]);
	const wmsDispatchBillDetailList = ref([]);
	const open = ref(false);
	const loading = ref(true);
	const showSearch = ref(true);
	const ids = ref([]);
	const checkedWmsDispatchBillDetail = ref([]);
	const single = ref(true);
	const multiple = ref(true);
	const total = ref(0);
	const title = ref("");
	const data = reactive({
		form: {},
		queryParams: {
			pageNum: 1,
			pageSize: 10,
			serialNo: null,
			carrierApplyId: null,
			carrierNo:null
		},
		rules: {
			carrierNo: [{
				required: true,
				message: "承运单号不能为空",
				trigger: "change"
			}],
		}
	});

	const {
		queryParams,
		form,
		rules
	} = toRefs(data);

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
			id: null,
			serialNo: null,
			carrierApplyId: null,
			outWarehouseId: null,
			saleOrderId: null,
			remark: null
		};
		wmsDispatchBillDetailList.value = [];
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
			wmsDispatchBillDetailList.value = response.data.wmsDispatchBillDetailList;
			open.value = true;
			title.value = "修改车辆调度单";
		});
	}

	function submitForm() {
		proxy.$refs["dispatchBillRef"].validate(valid => {
			if (valid) {
				form.value.wmsDispatchBillDetailList = wmsDispatchBillDetailList.value;
				if (form.value.id != null) {
					updateDispatchBill(form.value).then(response => {
						proxy.$modal.msgSuccess("修改成功");
						open.value = false;
						getList();
					});
				} else {
					addDispatchBill(form.value).then(response => {
						proxy.$modal.msgSuccess("新建成功");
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

	/** 车辆调度单明细序号 */
	function rowWmsDispatchBillDetailIndex({
		row,
		rowIndex
	}) {
		row.index = rowIndex + 1;
	}

	/** 车辆调度单明细添加按钮操作 */
	function handleAddWmsDispatchBillDetail() {
		let obj = {};
		obj.dispatchBillNo = "";
		obj.plateNo = "";
		obj.driver = "";
		obj.contactTel = "";
		obj.load = "";
		obj.remark = "";
		wmsDispatchBillDetailList.value.push(obj);
	}

	/** 车辆调度单明细删除按钮操作 */
	function handleDeleteWmsDispatchBillDetail() {
		if (checkedWmsDispatchBillDetail.value.length == 0) {
			proxy.$modal.msgError("请先选择要删除的车辆调度单明细数据");
		} else {
			const wmsDispatchBillDetails = wmsDispatchBillDetailList.value;
			const checkedWmsDispatchBillDetails = checkedWmsDispatchBillDetail.value;
			wmsDispatchBillDetailList.value = wmsDispatchBillDetails.filter(function(item) {
				return checkedWmsDispatchBillDetails.indexOf(item.index) == -1
			});
		}
	}

	/** 复选框选中数据 */
	function handleWmsDispatchBillDetailSelectionChange(selection) {
		checkedWmsDispatchBillDetail.value = selection.map(item => item.index)
	}

	/** 导出按钮操作 */
	function handleExport() {
		ElMessageBox.confirm('是否确认导出所有车辆调度单数据项?', "警告", {
			confirmButtonText: "确定",
			cancelButtonText: "取消",
			type: "warning"
		}).then(function() {
			return exportDispatchBill(val).then(res => {
				proxy.download(res.msg);
			});
		})
	}
	
	function handleSelectCarrierBill(row){
		// console.log(row)
		form.value.carrierApplyId = row.id;
		form.value.carrierNo = row.serialNo;
		form.value.outWarehouseId = row.outWarehouseId;
		form.value.outWarehouseNo = row.outWarehouseNo;
		form.value.customerName = row.customerName;
		form.value.address = row.shippingAddress;
		form.value.contact = row.contact;
		form.value.contactTel = row.contactTel;
		form.value.deliveryDate = row.deliveryDate;
		form.value.carrierUser = row.carrierUser;
		form.value.carrierUserName = row.carrierUserName;
		form.value.distance = row.distance;
		openSelectCarrierBill.value = false;
		
	}

	getList();
</script>
