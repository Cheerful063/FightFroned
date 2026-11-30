<template>
	<div class="app-container">
		<el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="100px">
			<el-form-item label="退货单号" prop="returnNo">
				<el-input v-model="queryParams.returnNo" placeholder="请输入退货单号" clearable @keyup.enter="handleQuery" />
			</el-form-item>

			<el-form-item label="发货单号" prop="deliveryNo">
				<el-input v-model="queryParams.deliveryNo" placeholder="请输入发货单号" clearable @keyup.enter="handleQuery" />
			</el-form-item>

			<el-form-item label="合同编号" prop="contractNo">
				<el-input v-model="queryParams.contractNo" placeholder="请输入合同编号" clearable @keyup.enter="handleQuery" />
			</el-form-item>
			<el-form-item label="客户名称" prop="customerId">
				<el-select v-model="queryParams.customerId" placeholder="请选择客户" clearable>
					<el-option v-for="c in customerList" :key="c.id" :value="c.id" :label="c.name"></el-option>
				</el-select>
			</el-form-item>
			<el-form-item label="退货日期" style="width: 308px;font-weight: bold;">
				<el-date-picker v-model="daterangeReturnDate" value-format="YYYY-MM-DD" type="daterange"
					range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
			</el-form-item>
			<el-form-item label="入库状态" prop="status">
				<el-select v-model="queryParams.status" placeholder="请选择入库状态" clearable>
					<el-option v-for="dict in scm_in_warehouse_status" :key="dict.value" :label="dict.label"
						:value="dict.value" />
				</el-select>
			</el-form-item>
			<el-form-item>
				<el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
				<el-button icon="Refresh" @click="resetQuery">重置</el-button>
			</el-form-item>
		</el-form>

		<el-row :gutter="10" class="mb8">
			<el-col :span="1.5">
				<el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['sale:return:add']">新增
				</el-button>
			</el-col>
			<el-col :span="1.5">
				<el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate"
					v-hasPermi="['sale:return:edit']">修改
				</el-button>
			</el-col>
			<el-col :span="1.5">
				<el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete"
					v-hasPermi="['sale:return:remove']">删除
				</el-button>
			</el-col>
			<el-col :span="1.5">
				<el-button type="warning" plain icon="Download" @click="handleExport"
					v-hasPermi="['sale:return:export']">导出
				</el-button>
			</el-col>
			<right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
		</el-row>

		<el-table v-loading="loading" :data="returnList" @selection-change="handleSelectionChange">
			<el-table-column type="selection" width="55" align="center" />
			<el-table-column label="编号" align="center" prop="id" />
			<el-table-column label="退货单号" align="center" prop="returnNo" />
			<el-table-column label="发货单号" align="center" prop="deliveryNo" />
			<el-table-column label="合同编号" align="center" prop="contractNo" />
			<el-table-column label="客户名称" align="center" prop="customerName" />
			<!-- <el-table-column label="客户id" align="center" prop="customerId" /> -->
			<el-table-column label="退货日期" align="center" prop="returnDate" width="180">
				<template #default="scope">
					<span>{{ parseTime(scope.row.returnDate, '{y}-{m}-{d}') }}</span>
				</template>
			</el-table-column>
			<el-table-column label="退款金额" align="center" prop="returnAmount" />
			<el-table-column label="入库状态" align="center" prop="status">
				<template #default="scope">
					<dict-tag :options="scm_in_warehouse_status" :value="scope.row.status" />
				</template>
			</el-table-column>
			<el-table-column label="操作" align="center" class-name="small-padding fixed-width">
				<template #default="scope">
					<el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)"
						v-hasPermi="['sale:return:edit']">修改
					</el-button>
					<el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)"
						v-hasPermi="['sale:return:remove']">删除
					</el-button>
				</template>
			</el-table-column>
		</el-table>

		<pagination v-show="total>0" :total="total" v-model:page="queryParams.pageNum"
			v-model:limit="queryParams.pageSize" @pagination="getList" />

		<!-- 添加或修改销售退货对话框 -->
		<el-dialog :title="title" v-model="open" width="1000px" append-to-body>
			<el-form ref="returnRef" :model="form" :rules="rules" label-width="80px">
				<el-form-item label="发货单号" prop="deliveryNo">
					<el-input v-model="form.deliveryNo" placeholder="请输入发货单号" >
						<template #append>
							<el-button @click="openDeliverySelect = true">选择</el-button>
						</template>
					</el-input>
				</el-form-item>

				<el-form-item label="退货日期" prop="returnDate">
					<el-date-picker clearable v-model="form.returnDate" type="date" value-format="YYYY-MM-DD"
						placeholder="请选择退货日期">
					</el-date-picker>
				</el-form-item>
				<el-form-item label="退款原因" prop="returnReason">
					<el-input v-model="form.returnReason" placeholder="请输入退款原因" />
				</el-form-item>
				<el-form-item label="备注" prop="remark">
					<el-input v-model="form.remark" placeholder="请输入退款原因" />
				</el-form-item>

				<el-divider content-position="center">退货明细信息</el-divider>
				<el-row :gutter="10" class="mb8">
					<el-col :span="1.5">
						<el-button type="primary" icon="Plus" @click="handleAddScmSaleReturnDetail">添加</el-button>
					</el-col>
					<el-col :span="1.5">
						<el-button type="danger" icon="Delete" @click="handleDeleteScmSaleReturnDetail">删除</el-button>
					</el-col>
				</el-row>
				<el-table :data="scmSaleReturnDetailList" :row-class-name="rowScmSaleReturnDetailIndex"
					@selection-change="handleScmSaleReturnDetailSelectionChange" ref="scmSaleReturnDetail">
					<el-table-column type="selection" width="50" align="center" />
					<el-table-column label="序号" align="center" prop="index" width="50" />
					<!-- <el-table-column label="物料id" prop="materialId" width="150">
						<template #default="scope">
							<el-input v-model="scope.row.materialId" placeholder="请输入物料id" />
						</template>
					</el-table-column> -->
					<el-table-column label="物料" prop="materialName" width="150">
						<template #default="scope">
							<el-input v-model="scope.row.materialName" placeholder="请选择物料" readonly>
								<template #append>
									<el-button @click="currentDetail = scope.row; openMaterialSelect = true">选择</el-button>
								</template>
							</el-input>
							
						</template>
					</el-table-column>
					<el-table-column label="型号" prop="materialModel" width="150">
						<template #default="scope">
							<el-input v-model="scope.row.materialModel" placeholder="请先选择物料" readonly/>
						</template>
					</el-table-column>
					<el-table-column label="规格" prop="materialSpec" width="150">
						<template #default="scope">
							<el-input v-model="scope.row.materialSpec" placeholder="请先选择物料" readonly/>
						</template>
					</el-table-column>
					<el-table-column label="单位" prop="materialUnit" width="150">
						<template #default="scope">
							<el-input v-model="scope.row.materialUnit" placeholder="请先选择物料" readonly />
						</template>
					</el-table-column>



					<el-table-column label="价格" prop="price" width="150">
						<template #default="scope">
							<el-input v-model="scope.row.price" placeholder="请先选择物料" readonly />
						</template>
					</el-table-column>
					<el-table-column label="订货数量" prop="bookQuantity" width="150">
						<template #default="scope">
							<el-input v-model="scope.row.bookQuantity" placeholder="请输入订货数量" />
						</template>
					</el-table-column>
					<el-table-column label="发货数量" prop="deliveryQuantity" width="150">
						<template #default="scope">
							<el-input v-model="scope.row.deliveryQuantity" placeholder="请输入发货数量" />
						</template>
					</el-table-column>
					<el-table-column label="退货数量" prop="returnQuantity" width="150">
						<template #default="scope">
							<el-input v-model="scope.row.returnQuantity" placeholder="请输入退货数量" />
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
					<el-button type="success" v-if="form.id != null" @click="submitForm(0)">保 存</el-button>
					<el-button type="primary" v-if="form.id != null" @click="submitForm(1)">提 交</el-button>
					<el-button type="primary" v-else @click="submitForm(1)">提 交</el-button>
					<el-button @click="cancel">取 消</el-button>
				</div>
			</template>
		</el-dialog>
		<!-- 选择发货单对话框 -->
		<DeliverySelect :open="openDeliverySelect" :status="'2'" @onCancel="openDeliverySelect = false" @onSelected="handleSelected" ></DeliverySelect>
		<!-- 选择详细信息 -->
		<MaterialSelect :open="openMaterialSelect" @onCancel="openMaterialSelect = false" @onSelected="handleMaterialSelected"></MaterialSelect>
	</div>
</template>

<script setup name="Return">
	import DeliverySelect from "@/components/Sale/DeliverySelect"
	import MaterialSelect from "@/components/Material/MaterialSelect"
	import {
		listCustomer
	} from "@/api/sale/customer"
	import {
		listReturn,
		getReturn,
		delReturn,
		addReturn,
		updateReturn,
		exportReturn
	} from "@/api/sale/return";
	import {
		ElMessageBox
	} from 'element-plus'
	const {
		proxy
	} = getCurrentInstance();





















	const {
		scm_in_warehouse_status
	} = proxy.useDict('scm_in_warehouse_status')









	const returnList = ref([]);
	const scmSaleReturnDetailList = ref([]);
	const open = ref(false);
	const loading = ref(true);
	const showSearch = ref(true);
	const ids = ref([]);
	const checkedScmSaleReturnDetail = ref([]);
	const single = ref(true);
	const multiple = ref(true);
	const total = ref(0);
	const title = ref("");
	const daterangeReturnDate = ref([]);
	const data = reactive({
		form: {},
		queryParams: {
			pageNum: 1,
			pageSize: 10,
			returnNo: null,
			deliveryId: null,
			deliveryNo: null,
			contractId: null,
			contractNo: null,
			customerId: null,
			returnDate: null,
			returnAmount: null,
			status: null,
		},
		rules: {
			deliveryNo: [{
				required: true,
				message: "发货单号不能为空",
				trigger: "blur"
			}],
			returnDate: [{
				required: true,
				message: "退货日期不能为空",
				trigger: "blur"
			}],
		}
	});

	const {
		queryParams,
		form,
		rules
	} = toRefs(data);

	/** 查询销售退货列表 */
	function getList() {
		loading.value = true;
		queryParams.value.params = {};
		if (null != daterangeReturnDate && '' != daterangeReturnDate) {
			queryParams.value.params["beginReturnDate"] = daterangeReturnDate.value[0];
			queryParams.value.params["endReturnDate"] = daterangeReturnDate.value[1];
		}
		listReturn(queryParams.value).then(response => {
			returnList.value = response.rows;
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
			returnNo: null,
			deliveryId: null,
			deliveryNo: null,
			contractId: null,
			contractNo: null,
			customerId: null,
			returnDate: null,
			returnAmount: null,
			returnReason: null,
			status: null,
			createBy: null,
			createTime: null,
			remark: null,
		};
		scmSaleReturnDetailList.value = [];
		proxy.resetForm("returnRef");
	}

	/** 搜索按钮操作 */
	function handleQuery() {
		queryParams.value.pageNum = 1;
		getList();
	}

	/** 重置按钮操作 */
	function resetQuery() {
		daterangeReturnDate.value = [];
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
		title.value = "添加销售退货";
	}

	/** 修改按钮操作 */
	function handleUpdate(row) {
		reset();
		const _id = row.id || ids.value
		getReturn(_id).then(response => {
			form.value = response.data;
			scmSaleReturnDetailList.value = response.data.scmSaleReturnDetailList;
			open.value = true;
			title.value = "修改销售退货";
		});
	}

	
	function submitForm(flag){
		proxy.$refs["returnRef"].validate(valid => {
			if(valid){
				form.value.scmSaleReturnDetailList = scmSaleReturnDetailList.value;
				if(form.value.id != null){
					updateReturn(form.value).then(response =>{
						proxy.$modal.msgSuccess(flag === 1 ? "提交成功" : "修改成功");
						open.value = false;
						getList();
					})
				}else{
					addReturn(form.value).then(response => {
						proxy.$modal.msgSuccess("新建成功");
						open.value = false;
						getList();
					})
				}
			}
		})
	}
	

	/** 删除按钮操作 */
	function handleDelete(row) {
		const _ids = row.id || ids.value;
		proxy.$modal.confirm('是否确认删除销售退货编号为"' + _ids + '"的数据项？').then(function() {
			return delReturn(_ids);
		}).then(() => {
			getList();
			proxy.$modal.msgSuccess("删除成功");
		}).catch(() => {});
	}

	/** 退货明细序号 */
	function rowScmSaleReturnDetailIndex({
		row,
		rowIndex
	}) {
		row.index = rowIndex + 1;
	}

	/** 退货明细添加按钮操作 */
	function handleAddScmSaleReturnDetail() {
		let obj = {};
		obj.materialId = "";
		obj.price = "";
		obj.bookQuantity = "";
		obj.deliveryQuantity = "";
		obj.returnQuantity = "";
		obj.detailRemark = "";
		scmSaleReturnDetailList.value.push(obj);
	}

	/** 退货明细删除按钮操作 */
	function handleDeleteScmSaleReturnDetail() {
		if (checkedScmSaleReturnDetail.value.length == 0) {
			proxy.$modal.msgError("请先选择要删除的退货明细数据");
		} else {
			const scmSaleReturnDetails = scmSaleReturnDetailList.value;
			const checkedScmSaleReturnDetails = checkedScmSaleReturnDetail.value;
			scmSaleReturnDetailList.value = scmSaleReturnDetails.filter(function(item) {
				return checkedScmSaleReturnDetails.indexOf(item.index) == -1
			});
		}
	}

	/** 复选框选中数据 */
	function handleScmSaleReturnDetailSelectionChange(selection) {
		checkedScmSaleReturnDetail.value = selection.map(item => item.index)
	}

	/** 导出按钮操作 */
	function handleExport() {
		ElMessageBox.confirm('是否确认导出所有销售退货数据项?', "警告", {
			confirmButtonText: "确定",
			cancelButtonText: "取消",
			type: "warning"
		}).then(function() {
			return exportReturn(val).then(res => {
				proxy.download(res.msg);
			});
		})
	}

	const customerList = ref([])

	function getcustomerList() {
		listCustomer({
			pageNum: 1,
			pageSize: 999
		}).then(res => {
			customerList.value = res.rows;
		})
	}
	
	const openDeliverySelect = ref(false)
	function handleSelected(rows){
		// console.log(rows)
		const row = rows[0];
		form.value.deliveryNo = row.deliveryNo;
		form.value.deliveryId = row.id;
		form.value.contractId = row.contractId;
		form.value.customerId = row.customerId;
		openDeliverySelect.value = false;
	}
	
	const openMaterialSelect = ref(false)
	const currentDetail = ref({})
	function handleMaterialSelected(rows){
		const row = rows[0];
		// console.log(row);
		currentDetail.value.materialId = row.id;
		currentDetail.value.materialName = row.name;
		currentDetail.value.materialModel = row.model;
		currentDetail.value.materialSpec = row.specification;
		currentDetail.value.materialUnit = row.unit;
		currentDetail.value.price = row.price;
		openMaterialSelect.value = false;
	}
	
	

	getcustomerList();
	getList();
</script>
