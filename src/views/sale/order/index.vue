<template>
	<div class="app-container">
		<el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="68px">
			<el-form-item label="订单编号" prop="orderNo">
				<el-input v-model="queryParams.orderNo" placeholder="请输入订单编号" clearable @keyup.enter="handleQuery" />
			</el-form-item>
			<el-form-item label="客户名称" prop="customerId">
				<el-select v-model="queryParams.customerId" placeholder="请选择客户" clearable>
					<el-option v-for="c in customerList" :key="c.id" :value="c.id" :label="c.name"></el-option>
				</el-select>
			</el-form-item>
			<el-form-item label="交货日期" style="width: 308px;font-weight: bold;">
				<el-date-picker v-model="daterangeDeliveryDate" value-format="YYYY-MM-DD" type="daterange"
					range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
			</el-form-item>

			<el-form-item label="申请人" prop="applyUser">
				<el-select v-model="queryParams.applyUser" placeholder="请选择申请人" clearable>
					<el-option v-for="u in userList" :key="u.userId" :value="u.userId" :label="u.nickName"></el-option>
				</el-select>
			</el-form-item>

			<el-form-item label="申请时间" style="width: 308px;font-weight: bold;">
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

			<el-form-item label="审核时间" style="width: 308px;font-weight: bold;">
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

		<el-row :gutter="10" class="mb8">
			<el-col :span="1.5">
				<el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['sale:order:add']">新建
				</el-button>
			</el-col>
			<el-col :span="1.5">
				<el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate"
					v-hasPermi="['sale:order:edit']">修改
				</el-button>
			</el-col>
			<el-col :span="1.5">
				<el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete"
					v-hasPermi="['sale:order:remove']">删除
				</el-button>
			</el-col>
			<el-col :span="1.5">
				<el-button type="warning" plain icon="Download" @click="handleExport"
					v-hasPermi="['sale:order:export']">导出
				</el-button>
			</el-col>
			<right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
		</el-row>

		<el-table v-loading="loading" :data="orderList" @selection-change="handleSelectionChange">
			<el-table-column type="selection" width="55" align="center" />
			<el-table-column label="编号" align="center" prop="id" />
			<el-table-column label="订单编号" align="center" prop="orderNo" />
			<el-table-column label="客户名称" align="center" prop="customerName" />
			<el-table-column label="联系人" align="center" prop="contact" />
			<el-table-column label="联系方式" align="center" prop="contactTel" />
			<el-table-column label="金额合计" align="center" prop="orderAmount" />
			<el-table-column label="交货日期" align="center" prop="deliveryDate" width="180">
				<template #default="scope">
					<span>{{ parseTime(scope.row.deliveryDate, '{y}-{m}-{d}') }}</span>
				</template>
			</el-table-column>
			<el-table-column label="申请人" align="center" prop="applyUserName" />
			<el-table-column label="申请时间" align="center" prop="applyTime" width="180">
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
			<el-table-column label="审核时间" align="center" prop="auditTime" width="180">
				<template #default="scope">
					<span>{{ parseTime(scope.row.auditTime, '{y}-{m}-{d}') }}</span>
				</template>
			</el-table-column>
			<el-table-column label="审核状态" align="center" prop="auditStatus">
				<template #default="scope">
					<dict-tag :options="audit_status" :value="scope.row.auditStatus" />
				</template>
			</el-table-column>
			<el-table-column label="操作" align="center" class-name="small-padding fixed-width" width="160px">
				<template #default="scope">
					<el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)"
						v-hasPermi="['sale:order:edit']">修改
					</el-button>
					<el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)"
						v-hasPermi="['sale:order:remove']">删除
					</el-button>
				</template>
			</el-table-column>
		</el-table>

		<pagination v-show="total>0" :total="total" v-model:page="queryParams.pageNum"
			v-model:limit="queryParams.pageSize" @pagination="getList" />

		<!-- 添加或修改销售订单对话框 -->
		<el-dialog :title="title" v-model="open" width="1000px" append-to-body>
			<el-form ref="orderRef" :model="form" :rules="rules" label-width="80px">

				<el-form-item label="客户名称" prop="customerId">
					<el-input v-model="form.customerName" placeholder="请选择客户" readonly>
						<template #append>
							<el-button @click="openCustomerSelect = true">选择</el-button>
						</template>
					</el-input>
				</el-form-item>

				<el-form-item label="交货日期" prop="deliveryDate" v-if="form.id == null">
					<el-date-picker clearable v-model="form.deliveryDate" type="date" value-format="YYYY-MM-DD"
						placeholder="请选择交货日期">
					</el-date-picker>
				</el-form-item>
				<el-form-item label="备注" prop="remark" v-if="form.id == null">
					<el-input v-model="form.remark" placeholder="请输入备注" />
				</el-form-item>

				<el-divider content-position="center">订单明细信息</el-divider>
				<el-row :gutter="10" class="mb8">
					<el-col :span="1.5">
						<el-button type="primary" icon="Plus" @click="handleAddScmSaleOrderDetail">添加</el-button>
					</el-col>
					<el-col :span="1.5">
						<el-button type="danger" icon="Delete" @click="handleDeleteScmSaleOrderDetail">删除</el-button>
					</el-col>
				</el-row>
				<el-table :data="scmSaleOrderDetailList" :row-class-name="rowScmSaleOrderDetailIndex"
					@selection-change="handleScmSaleOrderDetailSelectionChange" ref="scmSaleOrderDetail">
					<el-table-column type="selection" width="50" align="center" />
					<el-table-column label="序号" align="center" prop="index" width="50" />

					<el-table-column label="产品" prop="materialId" width="150">
						<template #default="scope">
							<el-input v-model="scope.row.materialName" placeholder="请选择产品">
								<template #append>
									<el-button @click="openMaterialSelect = true;currentDetail = scope.row">选择
									</el-button>
								</template>
							</el-input>
						</template>
					</el-table-column>

					<el-table-column label="型号" prop="materialModel" width="150">
						<template #default="scope">
							<el-input v-model="scope.row.materialModel" placeholder="请先选择产品" readonly />
						</template>
					</el-table-column>
					<el-table-column label="规格" prop="materialSpec" width="150">
						<template #default="scope">
							<el-input v-model="scope.row.materialSpec" placeholder="请先选择产品" readonly />
						</template>
					</el-table-column>
					<el-table-column label="单位" prop="materialUnit" width="150">
						<template #default="scope">
							<el-input v-model="scope.row.materialUnit" placeholder="请先选择产品" readonly />
						</template>
					</el-table-column>


					<el-table-column label="单价" prop="price" width="150">
						<template #default="scope">
							<el-input v-model="scope.row.price" placeholder="请先选择产品" readonly />
						</template>
					</el-table-column>
					<el-table-column label="订货数量" prop="quantity" width="150">
						<template #default="scope">
							<el-input v-model="scope.row.quantity" placeholder="请输入订货数量" @blur="claAmount(scope.row)" />
						</template>
					</el-table-column>
					<el-table-column label="金额" prop="amount" width="150">
						<template #default="scope">
							<el-input v-model="scope.row.amount" placeholder="请输入金额" readonly />
						</template>
					</el-table-column>
					<el-table-column label="备注" prop="detailRemark" width="150">
						<template #default="scope">
							<el-input v-model="scope.row.detailRemark" placeholder="请输入备注" />
						</template>
					</el-table-column>
				</el-table>
			</el-form>
			<template #footer>
				<div class="dialog-footer">
					<el-button v-if="form.id == null" type="primary" @click="submitForm">确 定</el-button>
					<template v-else>

						<el-button type="success" @click="save">保 存</el-button>
						<el-button type="primary" @click="submit">提 交</el-button>
					</template>
					<el-button @click="cancel">取 消</el-button>
				</div>
			</template>
		</el-dialog>

		<CustomerSelect :open="openCustomerSelect" @onCancel="openCustomerSelect = false"
			@onSelected="handleCustomerSelect"></CustomerSelect>
		<MaterialSelect :open="openMaterialSelect" @onCancel="openMaterialSelect = false"
			@onSelected="handleMaterialSelect"></MaterialSelect>
	</div>
</template>

<script setup name="Order">
	import MaterialSelect from "/src/components/Material/MaterialSelect.vue"
	import CustomerSelect from "/src/components/Sale/CustomerSelect.vue"
	import {
		listCustomer
	} from "/src/api/sale/customer.js"
	import {
		listUser
	} from "@/api/system/user"
	import {
		listOrder,
		getOrder,
		delOrder,
		addOrder,
		updateOrder,
		exportOrder
	} from "@/api/sale/order";
	import {
		ElMessageBox
	} from 'element-plus'
	const {
		proxy
	} = getCurrentInstance();










	const audit_status = [{
			label: '驳回',
			value: '0'
		},
		{
			label: '通过',
			value: '1'
		},
	]




	const {
		apply_status
	} = proxy.useDict('apply_status')






	const {
		check_status
	} = proxy.useDict('check_status')




	const currentDetail = ref(null)
	const openMaterialSelect = ref(false)
	const openCustomerSelect = ref(false)
	const orderList = ref([]);
	const scmSaleOrderDetailList = ref([]);
	const open = ref(false);
	const loading = ref(true);
	const showSearch = ref(true);
	const ids = ref([]);
	const checkedScmSaleOrderDetail = ref([]);
	const single = ref(true);
	const multiple = ref(true);
	const total = ref(0);
	const title = ref("");
	const daterangeDeliveryDate = ref([]);
	const daterangeApplyTime = ref([]);
	const daterangeAuditTime = ref([]);

	const data = reactive({
		form: {},
		queryParams: {
			pageNum: 1,
			pageSize: 10,
			orderNo: null,
			customerId: null,
			applyUser: null,
			applyTime: null,
			applyStatus: null,
			auditUser: null,
			auditTime: null,
			auditStatus: null,
		},
		rules: {}
	});

	const {
		queryParams,
		form,
		rules
	} = toRefs(data);

	/** 查询销售订单列表 */
	function getList() {
		loading.value = true;
		queryParams.value.params = {};
		if (null != daterangeDeliveryDate && '' != daterangeDeliveryDate) {
			queryParams.value.params["beginDeliveryDate"] = daterangeDeliveryDate.value[0];
			queryParams.value.params["endDeliveryDate"] = daterangeDeliveryDate.value[1];
		}
		if (null != daterangeApplyTime && '' != daterangeApplyTime) {
			queryParams.value.params["beginApplyTime"] = daterangeApplyTime.value[0];
			queryParams.value.params["endApplyTime"] = daterangeApplyTime.value[1];
		}
		if (null != daterangeAuditTime && '' != daterangeAuditTime) {
			queryParams.value.params["beginAuditTime"] = daterangeAuditTime.value[0];
			queryParams.value.params["endAuditTime"] = daterangeAuditTime.value[1];
		}
		if (null != daterangeDeliveryDate && '' != daterangeDeliveryDate) {
			queryParams.value.params["beginDeliveryDate"] = daterangeDeliveryDate.value[0];
			queryParams.value.params["endDeliveryDate"] = daterangeDeliveryDate.value[1];
		}
		listOrder(queryParams.value).then(response => {
			orderList.value = response.rows;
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
			orderNo: null,
			customerId: null,
			orderAmount: null,
			deliveryDate: null,
			applyUser: null,
			applyTime: null,
			applyStatus: null,
			auditUser: null,
			auditTime: null,
			auditStatus: null,
			auditComment: null,
			remark: null
		};
		scmSaleOrderDetailList.value = [];
		proxy.resetForm("orderRef");
	}

	/** 搜索按钮操作 */
	function handleQuery() {
		queryParams.value.pageNum = 1;
		getList();
	}

	/** 重置按钮操作 */
	function resetQuery() {
		daterangeDeliveryDate.value = [];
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
		title.value = "添加销售订单";
	}

	/** 修改按钮操作 */
	function handleUpdate(row) {
		reset();
		const _id = row.id || ids.value
		getOrder(_id).then(response => {
			form.value = response.data;
			scmSaleOrderDetailList.value = response.data.scmSaleOrderDetailList;
			open.value = true;
			title.value = "修改销售订单";
		});
	}

	function submitForm() {
		proxy.$refs["orderRef"].validate(valid => {
			if (valid) {
				form.value.scmSaleOrderDetailList = scmSaleOrderDetailList.value;
				if (form.value.id != null) {
					updateOrder(form.value).then(response => {
						proxy.$modal.msgSuccess("修改成功");
						open.value = false;
						getList();
					});
				} else {
					addOrder(form.value).then(response => {
						proxy.$modal.msgSuccess("新建成功");
						open.value = false;
						getList();
					});
				}
			}
		});
	}

	function save() {
		proxy.$refs["orderRef"].validate(valid => {
			if (!valid) return
			form.value.scmSaleOrderDetailList = scmSaleOrderDetailList.value;
			form.value.applyStatus = '0';
			updateOrder(form.value).then(respone => {
				proxy.$modal.msgSuccess("保存成功");
				open.value = false;
				getList();
			})

		})
	}

	function submit() {
		proxy.$refs["orderRef"].validate(valid => {
			if (!valid) return
			form.value.scmSaleOrderDetailList = scmSaleOrderDetailList.value;
			form.value.applyStatus = '1';
			updateOrder(form.value).then(respone => {
				proxy.$modal.msgSuccess("提交成功");
				open.value = false;
				getList();
			})

		})
	}

	/** 删除按钮操作 */
	function handleDelete(row) {
		const _ids = row.id || ids.value;

		ElMessageBox.confirm('是否确认删除销售订单编号为"' + _ids + '"的数据项？', "警告", {
			confirmButtonText: "确定",
			cancelButtonText: "取消",
			type: "warning"
		}).then(function() {
			return delOrder(_ids);
		}).then(() => {
			getList();
			proxy.$modal.msgSuccess("删除成功");
		}).catch(() => {});
	}

	/** 订单明细序号 */
	function rowScmSaleOrderDetailIndex({
		row,
		rowIndex
	}) {
		row.index = rowIndex + 1;
	}

	/** 订单明细添加按钮操作 */
	function handleAddScmSaleOrderDetail() {
		let obj = {};
		obj.materialId = "";
		obj.price = "";
		obj.quantity = "";
		obj.amount = "";
		obj.detailRemark = "";
		scmSaleOrderDetailList.value.push(obj);
	}

	/** 订单明细删除按钮操作 */
	function handleDeleteScmSaleOrderDetail() {
		if (checkedScmSaleOrderDetail.value.length == 0) {
			proxy.$modal.msgError("请先选择要删除的订单明细数据");
		} else {
			const scmSaleOrderDetails = scmSaleOrderDetailList.value;
			const checkedScmSaleOrderDetails = checkedScmSaleOrderDetail.value;
			scmSaleOrderDetailList.value = scmSaleOrderDetails.filter(function(item) {
				return checkedScmSaleOrderDetails.indexOf(item.index) == -1
			});
		}
	}

	/** 复选框选中数据 */
	function handleScmSaleOrderDetailSelectionChange(selection) {
		checkedScmSaleOrderDetail.value = selection.map(item => item.index)
	}

	/** 导出按钮操作 */
	function handleExport() {
		ElMessageBox.confirm('是否确认导出所有销售订单数据项?', "警告", {
			confirmButtonText: "确定",
			cancelButtonText: "取消",
			type: "warning"
		}).then(function() {
			return exportOrder(val).then(res => {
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

	function handleCustomerSelect(rows) {
		const row = rows[0]

		form.value.customerId = row.id;
		form.value.customerName = row.name

		openCustomerSelect.value = false;
	}

	function handleMaterialSelect(rows) {
		const row = rows[0]
		// console.log(row)
		currentDetail.value.materialId = row.id;
		currentDetail.value.materialName = row.name;
		currentDetail.value.materialModel = row.model;
		currentDetail.value.materialUnit = row.unit;
		currentDetail.value.price = row.price;
		currentDetail.value.materialSpec = row.specification;


		openMaterialSelect.value = false;
	}

	function claAmount(row) {
		const price = Number(row.price);
		const quantity = Number(row.quantity);
		row.amount = price * quantity;
	}




	getUserList();
	getCustomerList();
	getList();
</script>
