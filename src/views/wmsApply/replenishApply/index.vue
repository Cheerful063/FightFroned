<template>
	<div class="app-container">
		<el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="100px">
			<el-form-item label="单据号" prop="serialNo">
				<el-input v-model="queryParams.serialNo" placeholder="请输入单据号" clearable @keyup.enter="handleQuery" />
			</el-form-item>
			<el-form-item label="状态" prop="status">
				<el-select v-model="queryParams.status" placeholder="请选择状态" clearable>
					<el-option v-for="dict in wms_replenish_status" :key="dict.value" :label="dict.label" :value="dict.value" />
				</el-select>
			</el-form-item>
			<el-form-item label="申请人" prop="applyUser">
				<el-select v-model="queryParams.applyUser" placeholder="请输入申请人" clearable>
					<el-option v-for="u in userList" :key='u.userId' :value="u.userId" :label="u.nickName"></el-option>
				</el-select>
			</el-form-item>
			<el-form-item label="申请日期" style="width: 308px;font-weight: bold;">
				<el-date-picker v-model="daterangeApplyTime" value-format="YYYY-MM-DD" type="daterange"
					range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
			</el-form-item>
			<el-form-item label="审核人" prop="auditUser">
				<el-select v-model="queryParams.auditUser" placeholder="请输入审核人" clearable>
					<el-option v-for="u in userList" :key="u.userId" :label="u.nickName" :value="u.userId"></el-option>
				</el-select>
			</el-form-item>
			<el-form-item label="审核日期" style="width: 308px;font-weight: bold;">
				<el-date-picker v-model="daterangeAuditTime" value-format="YYYY-MM-DD" type="daterange"
					range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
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
			<el-form-item>
				<el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
				<el-button icon="Refresh" @click="resetQuery">重置</el-button>
			</el-form-item>
		</el-form>

<!-- 		<el-row :gutter="10" class="mb8">
			<el-col :span="1.5">
				<el-button type="primary" plain icon="Plus" @click="handleAdd"
					v-hasPermi="['wmsApply:replenishApply:add']">新增
				</el-button>
			</el-col>
			<el-col :span="1.5">
				<el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate"
					v-hasPermi="['wmsApply:replenishApply:edit']">修改
				</el-button>
			</el-col>
			<el-col :span="1.5">
				<el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete"
					v-hasPermi="['wmsApply:replenishApply:remove']">删除
				</el-button>
			</el-col>
			<el-col :span="1.5">
				<el-button type="warning" plain icon="Download" @click="handleExport"
					v-hasPermi="['wmsApply:replenishApply:export']">导出
				</el-button>
			</el-col>
			<right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
		</el-row>
 -->
		<el-table v-loading="loading" :data="replenishApplyList" @selection-change="handleSelectionChange">
			<el-table-column type="selection" width="55" align="center" />
			<el-table-column label="编号" align="center" prop="id" />
			<el-table-column label="单据号" align="center" prop="serialNo" />
			<el-table-column label="状态" align="center" prop="status">
				<template #default="scope">
					<dict-tag :options="wms_replenish_status" :value="scope.row.status" />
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
						v-hasPermi="['wmsApply:replenishApply:edit']">修改
					</el-button>
					<el-button v-if="scope.row.applyStatus == '0' || (scope.row.applyStatus == '2' && scope.row.auditStatus == '0') " link type="primary" icon="Delete" @click="handleDelete(scope.row)"
						v-hasPermi="['wmsApply:replenishApply:remove']">删除
					</el-button>
					<el-button v-if="scope.row.applyStatus == '2' && scope.row.auditStatus == '1' && scope.row.status == '1'" link type="primary" icon="Plus" @click="handleReplenish(scope.row)"
						v-hasPermi="['wmsApply:replenishApply:edit']">生成采购申请
					</el-button>
				</template>
			</el-table-column>
		</el-table>

		<pagination v-show="total>0" :total="total" v-model:page="queryParams.pageNum"
			v-model:limit="queryParams.pageSize" @pagination="getList" />

		<!-- 添加或修改补货申请对话框 -->
		<el-dialog :title="title" v-model="open" width="1000px" append-to-body>
			<el-form ref="replenishApplyRef" :model="form" :rules="rules" label-width="100px">
				<el-form-item label="单据号" prop="serialNo">
					<el-input v-model="form.serialNo" placeholder="请输入单据号" disabled />
				</el-form-item>
				<el-form-item label="状态" prop="status">
					<el-select v-model="form.status" placeholder="请选择状态" disabled>
						<el-option v-for="d in wms_replenish_status" :label="d.label" :value="d.value" :key="d.value" />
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
					<el-input v-model="form.auditComment" placeholder="请输入审核意见" disabled/>
				</el-form-item>
				<el-form-item label="备注" prop="remark">
					<el-input v-model="form.remark" placeholder="请输入备注" :disabled="isReadonly" />
				</el-form-item>
				<el-form-item label="生成采购申请" prop="purchaseApplyFlag">
					<el-select v-model="form.purchaseApplyFlag" disabled>
						<el-option v-for="i in isBill" :key="i.value" :label="i.label" :value="i.value"></el-option>
					</el-select>
				</el-form-item>
				<el-divider content-position="center">补货申请明细信息</el-divider>
				<el-row :gutter="10" class="mb8">
					<el-col :span="1.5">
						<el-button type="primary" icon="Plus" @click="handleAddWmsReplenishApplyDetail" v-if="!isReadonly">添加</el-button>
					</el-col>
					<el-col :span="1.5">
						<el-button type="danger" icon="Delete" @click="handleDeleteWmsReplenishApplyDetail" v-if="!isReadonly">删除
						</el-button>
					</el-col>
				</el-row>
				<el-table :data="wmsReplenishApplyDetailList" :row-class-name="rowWmsReplenishApplyDetailIndex"
					@selection-change="handleWmsReplenishApplyDetailSelectionChange" ref="wmsReplenishApplyDetail">
					<el-table-column type="selection" width="50" align="center" />
					<el-table-column label="序号" align="center" prop="index" width="50" />
					<el-table-column label="物料" prop="materialName" width="150">
						<template #default="scope">
							<el-input v-model="scope.row.materialName" placeholder="请输入物料" readonly>
								<template #append v-if="!isReadonly">
									<el-button @click="openMaterialSelect = true;currentDetail = scope.row">选择</el-button>
								</template>
							</el-input>
							
						</template>
					</el-table-column>
					<el-table-column label="补货数量" prop="quantity" width="150">
						<template #default="scope">
							<el-input v-model="scope.row.quantity" placeholder="请输入补货数量" :disabled="isReadonly"/>
						</template>
					</el-table-column>
					<el-table-column label="仓库"  width="150">
						<template #default="scope">
							<el-select v-model="scope.row.warehouseId" placeholder="请选择仓库" :disabled="isReadonly">
								<el-option v-for="w in warehouseList" :key="w.id" :value="w.id" :label="w.name"></el-option>
							</el-select>
						</template>
					</el-table-column>
					<el-table-column label="库区"  width="150">
						<template #default="scope">
							<el-select  v-model="scope.row.whRegionId" placeholder="请选择库区" :disabled="isReadonly">
								<el-option v-for="r in warehouseRegionList" :key='r.id' :value="r.id" :label="r.name"></el-option>
							</el-select>
						</template>
					</el-table-column>
					<el-table-column label="库位" prop="whLocationId" width="150">
						<template #default="scope">
							<el-select v-model="scope.row.whLocationId" placeholder="请选择库位" :disabled="isReadonly">
								<el-option v-for="l in warehouseLocation" :key="l.id" :value="l.id" :label="l.name"></el-option>
							</el-select>
						</template>
					</el-table-column>
					<el-table-column label="备注" prop="detailRemark" width="150">
						<template #default="scope">
							<el-input v-model="scope.row.detailRemark" placeholder="请输入备注" :disabled="isReadonly"/>
						</template>
					</el-table-column>
				</el-table>
			</el-form>
			<template #footer>
				<div class="dialog-footer">
					<el-button type="success" @click="save" :disabled="isReadonly">保 存</el-button>
					<el-button type="primary" @click="submit" :disabled="isReadonly">提 交</el-button>
					<el-button @click="cancel">取 消</el-button>
				</div>
			</template>
		</el-dialog>
		
		
		<MaterialSelect :open="openMaterialSelect" @onCancel="openMaterialSelect = false"
		 @onSelected="handeleMaterialSelect"></MaterialSelect>
	</div>
</template>

<script setup name="ReplenishApply">
	import { listUser } from "@/api/system/user"
	
	import MaterialSelect from "@/components/Material/MaterialSelect"
	import {
		listReplenishApply,
		getReplenishApply,
		delReplenishApply,
		addReplenishApply,
		updateReplenishApply,
		exportReplenishApply,listWarehouse,listWarehouseRegion,listWareLocation
	} from "@/api/wmsApply/replenishApply";
	import {
		ElMessageBox
	} from 'element-plus'
	const {
		proxy
	} = getCurrentInstance();








	const isBill = [
		{value: '1', label: '是'},
		{value: '0', label: '否'}
	]


	const {
		apply_status
	} = proxy.useDict('apply_status')






	const {
		audit_status
	} = proxy.useDict('audit_status')
	
	
	const {wms_replenish_status} = proxy.useDict('wms_replenish_status')






	const isReadonly = ref(false)
	const currentDetail = ref(null)
	const openMaterialSelect = ref(false)
	const replenishApplyList = ref([]);
	const wmsReplenishApplyDetailList = ref([]);
	const open = ref(false);
	const loading = ref(true);
	const showSearch = ref(true);
	const ids = ref([]);
	const checkedWmsReplenishApplyDetail = ref([]);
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
			applyUser: null,
			applyTime: null,
			applyStatus: null,
			auditUser: null,
			auditTime: null,
			auditStatus: null,
			status: null
		},
		rules: {}
	});

	const {
		queryParams,
		form,
		rules
	} = toRefs(data);

	const userList = ref([])
	function getApplyUSerList() {
		listUser({pageNum:1,pageSize:999}).then(res => {
			userList.value = res.rows;
		})
	}


	/** 查询补货申请列表 */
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
		
		listReplenishApply(queryParams.value).then(response => {
			replenishApplyList.value = response.rows;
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
			status: null,
			applyUser: null,
			applyTime: null,
			applyStatus: null,
			auditUser: null,
			auditTime: null,
			auditStatus: null,
			auditComment: null,
			remark: null,
			purchaseApplyFlag: null,
		};
		isReadonly.value = false;
		wmsReplenishApplyDetailList.value = [];
		proxy.resetForm("replenishApplyRef");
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
		title.value = "添加补货申请";
	}

	/** 修改按钮操作 */
	function handleUpdate(row) {
		reset();
		const _id = row.id || ids.value
		getReplenishApply(_id).then(response => {
			form.value = response.data;
			wmsReplenishApplyDetailList.value = response.data.wmsReplenishApplyDetailList;
			
			// 情况123只读；待审核 或者 已审核且通过
			isReadonly.value = response.data.applyStatus == '1' || (response.data.applyStatus == '2' && response.data.auditStatus == '1');
			
			open.value = true;
			title.value = "修改补货申请";
		});
	}

	function submitForm() {
		proxy.$refs["replenishApplyRef"].validate(valid => {
			if (valid) {
				form.value.wmsReplenishApplyDetailList = wmsReplenishApplyDetailList.value;
				if (form.value.id != null) {
					updateReplenishApply(form.value).then(response => {
						proxy.$modal.msgSuccess("修改成功");
						open.value = false;
						getList();
					});
				} else {
					addReplenishApply(form.value).then(response => {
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
		ElMessageBox.confirm('是否确认删除补货申请编号为"' + _ids + '"的数据项？', "警告", {
			confirmButtonText: "确定",
			cancelButtonText: "取消",
			type: "warning"
		}).then(function() {
			return delReplenishApply(_ids);
		}).then(() => {
			getList();
			proxy.$modal.msgSuccess("删除成功");
		}).catch(() => {});
	}

	/** 补货申请明细序号 */
	function rowWmsReplenishApplyDetailIndex({
		row,
		rowIndex
	}) {
		row.index = rowIndex + 1;
	}

	/** 补货申请明细添加按钮操作 */
	function handleAddWmsReplenishApplyDetail() {
		let obj = {};
		obj.materialId = "";
		obj.quantity = "";
		obj.warehouseId = "";
		obj.whRegionId = "";
		obj.whLocationId = "";
		obj.detailRemark = "";
		obj.materialName = '';
		wmsReplenishApplyDetailList.value.push(obj);
	}

	/** 补货申请明细删除按钮操作 */
	function handleDeleteWmsReplenishApplyDetail() {
		if (checkedWmsReplenishApplyDetail.value.length == 0) {
			proxy.$modal.msgError("请先选择要删除的补货申请明细数据");
		} else {
			const wmsReplenishApplyDetails = wmsReplenishApplyDetailList.value;
			const checkedWmsReplenishApplyDetails = checkedWmsReplenishApplyDetail.value;
			wmsReplenishApplyDetailList.value = wmsReplenishApplyDetails.filter(function(item) {
				return checkedWmsReplenishApplyDetails.indexOf(item.index) == -1
			});
		}
	}

	/** 复选框选中数据 */
	function handleWmsReplenishApplyDetailSelectionChange(selection) {
		checkedWmsReplenishApplyDetail.value = selection.map(item => item.index)
	}

	/** 导出按钮操作 */
	function handleExport() {
		ElMessageBox.confirm('是否确认导出所有补货申请数据项?', "警告", {
			confirmButtonText: "确定",
			cancelButtonText: "取消",
			type: "warning"
		}).then(function() {
			return exportReplenishApply(val).then(res => {
				proxy.download(res.msg);
			});
		})
	}
	
	function handleReplenish(row){
		ElMessageBox.confirm('是否确认生成采购申请清单?','警告',{
			confirmButtonText: "确定",
			cancelButtonText: "取消",
			type: "warning"
		}).then(() => {
			return getReplenishApply(row.id).then(res => {
				// console.log(res)
				res.data.status = '2' //采购中
				res.data.purchaseApplyFlag = '1' //已生成采购单
				return updateReplenishApply(res.data);
			}).then(response => {
				proxy.$modal.msgSuccess('生成采购单成功');
				getList();
			})
		}).catch(() => {});
	}
	
	
	function handeleMaterialSelect(rows){
		// console.log(rows)
		const row = rows[0] || []
		currentDetail.value.materialId = row.id;
		currentDetail.value.materialName = row.name;
		openMaterialSelect.value = false
		currentDetail.value = null;
		
	}
	
	const warehouseList = ref([])
	function getWarehouseList(){
		listWarehouse().then(res => {
			warehouseList.value = res.data;
		})
	}
	
	const warehouseRegionList = ref([])
	function getWarehouseRegionList(){
		listWarehouseRegion().then(res => {
			warehouseRegionList.value = res.data;
		})
	}
	
	const warehouseLocation = ref([])
	function getWarehouseLocationList() {
		listWareLocation().then(res => {
			warehouseLocation.value = res.data;
		})
	}

	function save() {
		proxy.$refs["replenishApplyRef"].validate(valid => {
			if(!valid) return;
			form.value.applyStatus = '0';
			form.value.wmsReplenishApplyDetailList = wmsReplenishApplyDetailList.value;
			updateReplenishApply(form.value).then(() => {
				proxy.$modal.msgSuccess("保存成功");
				open.value = false;
				getList();
			})
		})
	}
	
	function submit() {
		proxy.$refs["replenishApplyRef"].validate(valid => {
			if(!valid) return;
			form.value.applyStatus = '1';
			form.value.wmsReplenishApplyDetailList = wmsReplenishApplyDetailList.value;
			updateReplenishApply(form.value).then(() => {
				proxy.$modal.msgSuccess("提交成功");
				open.value = false;
				getList();
			})
		})
	}

	getWarehouseLocationList();
	getWarehouseRegionList();
	getWarehouseList();
	getApplyUSerList();
	getList();
</script>
