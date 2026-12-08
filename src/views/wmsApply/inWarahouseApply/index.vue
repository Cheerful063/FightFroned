<template>
	<div class="app-container">
		<el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="68px">
			<el-form-item label="申请单号" prop="serialNo">
				<el-input v-model="queryParams.serialNo" placeholder="请输入申请单号" clearable @keyup.enter="handleQuery" />
			</el-form-item>
			<el-form-item label="供应商" prop="supplierId">
				<el-select v-model="queryParams.supplierId" placeholder="请选择供应商">
					<el-option v-for="s in supplierList" :key="s.id" :label="s.name" :value="s.id"></el-option>
				</el-select>
			</el-form-item>
			<el-form-item label="申请人" prop="applyUserName">
				<el-input v-model="queryParams.applyUserName" placeholder="请输入申请人" clearable
					@keyup.enter="handleQuery" />
			</el-form-item>
			<el-form-item label="申请日期" style="width: 308px;font-weight: bold;">
				<el-date-picker v-model="daterangeApplyTime" value-format="YYYY-MM-DD" type="daterange"
					range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
			</el-form-item>
			<el-form-item label="业务类型" prop="bizType">
				<el-select v-model="queryParams.bizType" placeholder="请选择业务类型" clearable>
					<el-option v-for="dict in event_type" :key="dict.value" :label="dict.label" :value="dict.value" />
				</el-select>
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
					<el-option v-for="dict in billStatusOptions" :key="dict.value" :label="dict.label"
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
				<el-button type="primary" plain icon="Plus" @click="handleAdd"
					v-hasPermi="['wmsApply:inWarahouseApply:add']">新增
				</el-button>
			</el-col>
			<el-col :span="1.5">
				<el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate"
					v-hasPermi="['wmsApply:inWarahouseApply:edit']">修改
				</el-button>
			</el-col>
			<el-col :span="1.5">
				<el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete"
					v-hasPermi="['wmsApply:inWarahouseApply:remove']">删除
				</el-button>
			</el-col>
			<el-col :span="1.5">
				<el-button type="warning" plain icon="Download" @click="handleExport"
					v-hasPermi="['wmsApply:inWarahouseApply:export']">导出
				</el-button>
			</el-col>
			<right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
		</el-row>

		<el-table v-loading="loading" :data="inWarahouseApplyList" @selection-change="handleSelectionChange">
			<el-table-column type="selection" width="55" align="center" />
			<el-table-column label="编号" align="center" prop="id" />
			<el-table-column label="单据号" align="center" prop="serialNo" />
			<el-table-column label="状态" align="center" prop="billStatus">
				<template #default="scope">
					<dict-tag :options="billStatusOptions" :value="scope.row.billStatus" />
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

			<el-table-column label="操作" align="center" class-name="small-padding fixed-width" width="160px">
				<template #default="scope">
					<el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)"
						v-hasPermi="['wmsApply:inWarahouseApply:edit']">修改
					</el-button>
					<el-button v-if="scope.row.applyStatus == '2' && scope.row.billStatus == '0' " link type="primary"
						icon="Edit" @click="handleIn(scope.row)" v-hasPermi="['wmsApply:inWarahouseApply:edit']">入库
					</el-button>
					<el-button v-if="scope.row.applyStatus == '0'" link type="primary" icon="Delete"
						@click="handleDelete(scope.row)" v-hasPermi="['wmsApply:inWarahouseApply:remove']">删除
					</el-button>
				</template>
			</el-table-column>
		</el-table>

		<pagination v-show="total>0" :total="total" v-model:page="queryParams.pageNum"
			v-model:limit="queryParams.pageSize" @pagination="getList" />

		<!-- 添加或修改入库申请对话框 -->
		<el-dialog :title="title" v-model="open" width="1000px" append-to-body>
			<el-form ref="inWarahouseApplyRef" :model="form" :rules="rules" label-width="80px">
				<el-form-item label="申请单号" prop="serialNo">
					<el-input v-model="form.serialNo" placeholder="请输入申请单号" disabled />
				</el-form-item>
				<el-form-item label="业务类型" prop="bizType">
					<el-select v-model="form.bizType" placeholder="请选择业务类型" style="width: 100%;" :disabled="isReadonly">
						<el-option v-for="dict in event_type" :key="dict.value" :label="dict.label" :value="dict.value">
						</el-option>
					</el-select>
				</el-form-item>
				<el-form-item label="供应商" prop="supplierId">
					<el-select v-model="form.supplierId" placeholder="请选择供应商" style="width: 100%;" :disabled="isReadonly">
						<el-option v-for="s in supplierList" :key="s.id" :label="s.name" :value="s.id"></el-option>
					</el-select>
				</el-form-item>
				<el-form-item label="合同类型" prop="contractType">
					<el-select v-model="form.contractType" placeholder="请选择合同类型" disabled>
						<el-option v-for="dict in contract_type" :key="dict.value" :label="dict.label"
							:value="dict.value"></el-option>
					</el-select>
				</el-form-item>
				<el-form-item label="申请类型" prop="applyType">
					<el-select v-model="form.applyType" placeholder="请选择申请类型" disabled>
						<el-option v-for="dict in wms_apply_type" :key="dict.value" :label="dict.label"
							:value="dict.value"></el-option>
					</el-select>
				</el-form-item>
				<el-form-item label="申请人" prop="applyUserName">
					<el-input v-model="form.applyUserName" placeholder="请输入申请人" disabled />
				</el-form-item>
				<el-form-item label="申请日期" prop="applyTime">
					<el-date-picker clearable v-model="form.applyTime" type="date" value-format="YYYY-MM-DD"
						placeholder="请选择申请日期" disabled>
					</el-date-picker>
				</el-form-item>
				<el-form-item label="申请状态" prop="applyStatus">
					<el-select v-model="form.applyStatus" placeholder="请选择申请状态" disabled>
						<el-option v-for="dict in apply_status" :key="dict.value" :label="dict.label"
							:value="dict.value"></el-option>
					</el-select>
				</el-form-item>
				<el-form-item label="审核人" prop="auditUserName">
					<el-input v-model="form.auditUserName" placeholder="请输入审核人" disabled/>
				</el-form-item>
				<el-form-item label="审核日期" prop="auditTime">
					<el-date-picker clearable v-model="form.auditTime" type="date" value-format="YYYY-MM-DD"
						placeholder="请选择审核日期" disabled>
					</el-date-picker>
				</el-form-item>
				<el-form-item label="审核状态" prop="auditStatus">
					<el-select v-model="form.auditStatus" placeholder="请选择审核状态" disabled>
						<el-option v-for="dict in audit_status" :key="dict.value" :label="dict.label"
							:value="dict.value"></el-option>
					</el-select>
				</el-form-item>
				<el-form-item label="审核意见" prop="auditComment">
					<el-input v-model="form.auditComment" placeholder="请输入审核意见" disabled />
				</el-form-item>
				<el-form-item label="备注" prop="remark" :disabled="isReadonly">
					<el-input v-model="form.remark" placeholder="请输入备注" />
				</el-form-item>
				<el-form-item label="单据状态" prop="billStatus">
					<el-select v-model="form.billStatus" placeholder="请选择单据状态">
						<el-option v-for="s in billStatusOptions" :key="s.value" :value="s.value" :label="s.label">
						</el-option>
					</el-select>
				</el-form-item>
				<el-divider content-position="center">入库申请明细信息</el-divider>
				<el-row :gutter="10" class="mb8">
					<el-col :span="1.5">
						<el-button type="primary" icon="Plus" @click="handleAddWmsInWarehouseApplyDetail">添加</el-button>
					</el-col>
					<el-col :span="1.5">
						<el-button type="danger" icon="Delete" @click="handleDeleteWmsInWarehouseApplyDetail">删除
						</el-button>
					</el-col>
				</el-row>
				<el-table :data="wmsInWarehouseApplyDetailList" :row-class-name="rowWmsInWarehouseApplyDetailIndex"
					@selection-change="handleWmsInWarehouseApplyDetailSelectionChange" ref="wmsInWarehouseApplyDetail">
					<el-table-column type="selection" width="50" align="center" />
					<el-table-column label="序号" align="center" prop="index" width="50" />
					<el-table-column label="物料" prop="materialName" width="150">
						<template #default="scope">
							<el-input v-model="scope.row.materialName" disabled/>
						</template>
					</el-table-column>
					<el-table-column label="仓库" prop="warehouseId" width="150">
						<template #default="scope">
							<!-- <el-input v-model="scope.row.warehouseId" placeholder="请输入仓库编号" /> -->
							<el-select v-model="scope.row.warehouseId" placeholder="请输入仓库">
								<el-option v-for="w in warehouseList" :key="w.id" :label="w.name" :value="w.id">
								</el-option>
							</el-select>
						</template>
					</el-table-column>
					<el-table-column label="库区" prop="whRegionId" width="150">
						<template #default="scope">
							<!-- <el-input v-model="scope.row.whRegionId" placeholder="请输入库区编号" /> -->
							<el-select v-model="scope.row.whRegionId" placeholder="请选择库区">
								<el-option v-for="r in warehouseRegionList" :key="r.id" :label="r.name" :value="r.id"></el-option>
							</el-select>
						</template>
					</el-table-column>
					<el-table-column label="库位" prop="whLocationId" width="150">
						<template #default="scope">
							<!-- <el-input v-model="scope.row.whLocationId" placeholder="请输入库位编号" /> -->
							<el-select v-model="scope.row.whLocationId" placeholder="请选择库位">
								<el-option v-for="l in wareLocationList" :key="l.id" :label="l.name" :value="l.id" ></el-option>
							</el-select>
						</template>
					</el-table-column>
					
					<el-table-column label="到货数量" prop="totalQuantity" width="150">
						<template #default="scope">
							<el-input v-model="scope.row.totalQuantity" placeholder="请输入到货数量" />
						</template>
					</el-table-column>
					<el-table-column label="入库数量" prop="inQuantity" width="150">
						<template #default="scope">
							<el-input v-model="scope.row.inQuantity" placeholder="请输入入库数量" />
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
					<el-button v-if="!isReadonly" type="success" @click="save">保 存</el-button>
					<el-button v-if="!isReadonly" type="primary" @click="submit">提 交</el-button>
					<el-button @click="cancel">取 消</el-button>
				</div>
			</template>
		</el-dialog>
	</div>
</template>

<script setup name="InWarahouseApply">
	import {
		listWarehouse,listWarehouseRegion,listWareLocation
	} from "@/api/material/materialInventory"
	import {
		listSupplier
	} from "@/api/wmsApply/inWarehouseApplyAudit"
	import {
		listUser
	} from "@/api/system/user"
	import {
		listInWarahouseApply,
		getInWarahouseApply,
		delInWarahouseApply,
		addInWarahouseApply,
		updateInWarahouseApply,
		exportInWarahouseApply
	} from "@/api/wmsApply/inWarahouseApply";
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
		event_type
	} = proxy.useDict('event_type')






	const {
		contract_type
	} = proxy.useDict('contract_type')







	const {
		wms_apply_type
	} = proxy.useDict('wms_apply_type')






	const {
		audit_status
	} = proxy.useDict('audit_status')

	const billStatusOptions = [{
			value: '0',
			label: '未入库'
		},
		{
			value: '1',
			label: '已入库'
		}
	]




	const isReadonly = ref(false)





	const inWarahouseApplyList = ref([]);
	const wmsInWarehouseApplyDetailList = ref([]);
	const open = ref(false);
	const loading = ref(true);
	const showSearch = ref(true);
	const ids = ref([]);
	const checkedWmsInWarehouseApplyDetail = ref([]);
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
			bizBillId: null,
			bizType: null,
			supplierId: null,
			contractId: null,
			contractType: null,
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

	const userList = ref([])
	listUser({
		pageNum: 1,
		pageSize: 999
	}).then(res => {
		userList.value = res.rows;
		getList();
	})

	/** 查询入库申请列表 */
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

		const kw = queryParams.value.applyUserName;
		if (kw) {
			const hit = userList.value.find(u => u.nickName && u.nickName.includes(kw))
			queryParams.value.applyUser = hit ? String(hit.userId) : '-1'
		} else {
			queryParams.value.applyUser = null;
		}




		listInWarahouseApply(queryParams.value).then(response => {
			inWarahouseApplyList.value = response.rows;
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
			supplierId: null,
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
			billStatus: null,

		};
		isReadonly.value = false
		wmsInWarehouseApplyDetailList.value = [];
		proxy.resetForm("inWarahouseApplyRef");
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
		title.value = "添加入库申请";
	}

	/** 修改按钮操作 */
	function handleUpdate(row) {
		reset();
		const _id = row.id || ids.value
		getInWarahouseApply(_id).then(response => {
			form.value = response.data;
			wmsInWarehouseApplyDetailList.value = response.data.wmsInWarehouseApplyDetailList;
			
			isReadonly.value = response.data.applyStatus != '0'
			
			open.value = true;
			title.value = "修改入库申请";
		});
	}

/* 	function submitForm() {
		proxy.$refs["inWarahouseApplyRef"].validate(valid => {
			if (valid) {
				form.value.wmsInWarehouseApplyDetailList = wmsInWarehouseApplyDetailList.value;
				if (form.value.id != null) {
					updateInWarahouseApply(form.value).then(response => {
						proxy.$modal.msgSuccess("修改成功");
						open.value = false;
						getList();
					});
				} else {
					addInWarahouseApply(form.value).then(response => {
						proxy.$modal.msgSuccess("新增成功");
						open.value = false;
						getList();
					});
				}
			}
		});
	} */
	
	function save(){
		proxy.$refs["inWarahouseApplyRef"].validate(valid => {
			if (valid) {
				form.value.wmsInWarehouseApplyDetailList = wmsInWarehouseApplyDetailList.value;
				form.value.applyStatus = '0';
				const req = form.value.id != null ? updateInWarahouseApply(form.value) : addInWarahouseApply(form.value);
				req.then(() => {
					proxy.$modal.msgSuccess('保存成功');
					open.value = false;
					getList();
				})
				
			}
		})
	}
	
	function submit(){
		proxy.$refs["inWarahouseApplyRef"].validate(valid => {
			if (valid) {
				form.value.wmsInWarehouseApplyDetailList = wmsInWarehouseApplyDetailList.value;
				form.value.applyStatus = '1';
				const req = form.value.id != null ? updateInWarahouseApply(form.value) : addInWarahouseApply(form.value);
				req.then(() => {
					proxy.$modal.msgSuccess('提交成功');
					open.value = false;
					getList();
				})
				
			}
		})
	}
	
	/** 删除按钮操作 */
	function handleDelete(row) {
		const _ids = row.id || ids.value;

		ElMessageBox.confirm('是否确认删除入库申请编号为"' + _ids + '"的数据项？', "警告", {
			confirmButtonText: "确定",
			cancelButtonText: "取消",
			type: "warning"
		}).then(function() {
			return delInWarahouseApply(_ids);
		}).then(() => {
			getList();
			proxy.$modal.msgSuccess("删除成功");
		}).catch(() => {});
	}

	/** 入库申请明细序号 */
	function rowWmsInWarehouseApplyDetailIndex({
		row,
		rowIndex
	}) {
		row.index = rowIndex + 1;
	}

	/** 入库申请明细添加按钮操作 */
	function handleAddWmsInWarehouseApplyDetail() {
		let obj = {};
		obj.materialId = "";
		obj.warehouseId = "";
		obj.whLocationId = "";
		obj.whRegionId = "";
		obj.totalQuantity = "";
		obj.inQuantity = "";
		obj.serialNo = "";
		obj.batchNo = "";
		obj.productDate = "";
		obj.manufacturer = "";
		wmsInWarehouseApplyDetailList.value.push(obj);
	}

	/** 入库申请明细删除按钮操作 */
	function handleDeleteWmsInWarehouseApplyDetail() {
		if (checkedWmsInWarehouseApplyDetail.value.length == 0) {
			proxy.$modal.msgError("请先选择要删除的入库申请明细数据");
		} else {
			const wmsInWarehouseApplyDetails = wmsInWarehouseApplyDetailList.value;
			const checkedWmsInWarehouseApplyDetails = checkedWmsInWarehouseApplyDetail.value;
			wmsInWarehouseApplyDetailList.value = wmsInWarehouseApplyDetails.filter(function(item) {
				return checkedWmsInWarehouseApplyDetails.indexOf(item.index) == -1
			});
		}
	}

	/** 复选框选中数据 */
	function handleWmsInWarehouseApplyDetailSelectionChange(selection) {
		checkedWmsInWarehouseApplyDetail.value = selection.map(item => item.index)
	}

	/** 导出按钮操作 */
	function handleExport() {
		ElMessageBox.confirm('是否确认导出所有入库申请数据项?', "警告", {
			confirmButtonText: "确定",
			cancelButtonText: "取消",
			type: "warning"
		}).then(function() {
			return exportInWarahouseApply(val).then(res => {
				proxy.download(res.msg);
			});
		})
	}

	const supplierList = ref([])

	function getSupplierList() {
		listSupplier({
			pageNum: 1,
			pageSize: 999
		}).then(res => {
			supplierList.value = res.rows;
		})
	}


	// 入库
	function handleIn() {
		alert("1")
	}

	//仓库
	const warehouseList = ref([])
	function getWarehouse() {
		listWarehouse().then(res => {
			warehouseList.value = res.data;
		})
	}
	
	//库区
	const warehouseRegionList = ref([])
	function getWarehouseRegionList(){
		listWarehouseRegion().then(res => {
			warehouseRegionList.value = res.data;
		})
	}
	
	//库位
	const wareLocationList = ref([])
	function getWarehouseLocation(){
		listWareLocation().then(res => {
			wareLocationList.value = res.data;
		})
	}
	

	getSupplierList();
	getWarehouse();
	getWarehouseRegionList();
	getWarehouseLocation();
	// getList();
</script>
