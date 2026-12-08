<template>
	<div class="app-container">
		<el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="68px">
			<el-form-item label="物料名称" prop="materialName">
				<el-input v-model="queryParams.materialName" placeholder="请输入物料名称" clearable
					@keyup.enter="handleQuery" />
			</el-form-item>
			<el-form-item label="型号" prop="materialModel">
				<el-input v-model="queryParams.materialModel" placeholder="请输入型号" clearable
					@keyup.enter="handleQuery" />
			</el-form-item>
			<el-form-item label="规格" prop="materialSpecification">
				<el-input v-model="queryParams.materialSpecification" placeholder="请输入规格" clearable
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
					v-hasPermi="['material:materialInventory:add']">新增
				</el-button>
			</el-col>
			<el-col :span="1.5">
				<el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate"
					v-hasPermi="['material:materialInventory:edit']">修改
				</el-button>
			</el-col>
			<el-col :span="1.5">
				<el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete"
					v-hasPermi="['material:materialInventory:remove']">删除
				</el-button>
			</el-col>
			<el-col :span="1.5">
				<el-button type="warning" plain icon="Download" @click="handleExport"
					v-hasPermi="['material:materialInventory:export']">导出
				</el-button>
			</el-col>
			<right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
		</el-row>

		<el-table v-loading="loading" :data="materialInventoryList" @selection-change="handleSelectionChange">
			<el-table-column type="selection" width="55" align="center" />
			<el-table-column label="编号" align="center" prop="id" />
			<el-table-column label="仓库" align="center" prop="warehouseName" />
			<el-table-column label="物料编号" align="center" prop="materialCode" />
			<el-table-column label="物料名称" align="center" prop="materialName" />
			<el-table-column label="物料型号" align="center" prop="materialModel" />
			<el-table-column label="物料规格" align="center" prop="materialSpecification" />
			<el-table-column label="物料单位" align="center" prop="materialUnit" />
			<el-table-column label="物料单价" align="center" prop="materialPrice" />
			<el-table-column label="总库存" align="center" prop="totalInventory" />
			<el-table-column label="锁定库存" align="center" prop="freezeInventory" />
			<el-table-column label="库存上限" align="center" prop="maxInventory" />
			<el-table-column label="库存下限" align="center" prop="minInventory" />
			<el-table-column label="操作" align="center" class-name="small-padding fixed-width" width="200px">
				<template #default="scope">
					<el-button link type="primary" icon="Location" @click="handleMove(scope.row)"
						v-hasPermi="['material:materialInventory:edit']">移库
					</el-button>
					<el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)"
						v-hasPermi="['material:materialInventory:edit']">修改
					</el-button>
					<el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)"
						v-hasPermi="['material:materialInventory:remove']">删除
					</el-button>
				</template>
			</el-table-column>
		</el-table>

		<pagination v-show="total>0" :total="total" v-model:page="queryParams.pageNum"
			v-model:limit="queryParams.pageSize" @pagination="getList" />

		<!-- 添加或修改仓库物料信息对话框 -->
		<el-dialog :title="title" v-model="open" width="1000px" append-to-body>
			<el-form ref="materialInventoryRef" :model="form" :rules="rules" label-width="80px">
				<el-form-item label="物料名称" prop="materialName">
					<!-- <el-select v-model="form.materialId" placeholder="请选择物料" filterable style="width: 100%;">
						<el-option v-for="m in materialOptions" :key="m.id" :value="m.id" :label="m.name"></el-option>
					</el-select> -->
					<el-input v-model="form.materialName" placeholder="请选择物料">
						<template #append>
							<el-button @click="materialSelectOpen = true">选择</el-button>
						</template>
					</el-input>
				</el-form-item>

				<el-form-item label="仓库" prop="warehouseId">
					<el-select v-model="form.warehouseId" placeholder="请选择仓库" filterable style="width: 100%;">
						<el-option v-for="w in warehouseOptions" :key="w.id" :value="w.id" :label="w.name"></el-option>
					</el-select>
				</el-form-item>

				<el-form-item label="总库存" prop="totalInventory">
					<el-input v-model="form.totalInventory" placeholder="请输入总库存" />
				</el-form-item>
				<el-form-item label="锁定库存" prop="freezeInventory">
					<el-input v-model="form.freezeInventory" placeholder="请输入锁定库存" />
				</el-form-item>
				<el-form-item label="库存上限" prop="maxInventory">
					<el-input v-model="form.maxInventory" placeholder="请输入库存上限" />
				</el-form-item>
				<el-form-item label="库存下限" prop="minInventory">
					<el-input v-model="form.minInventory" placeholder="请输入库存下限" />
				</el-form-item>
				<el-divider content-position="center">仓库物料明细信息</el-divider>
				<el-row :gutter="10" class="mb8">
					<el-col :span="1.5">
						<el-button type="primary" icon="Plus" @click="handleAddWmsWarehouseMaterialDetail">添加
						</el-button>
					</el-col>
					<el-col :span="1.5">
						<el-button type="danger" icon="Delete" @click="handleDeleteWmsWarehouseMaterialDetail">删除
						</el-button>
					</el-col>
				</el-row>
				<el-table :data="wmsWarehouseMaterialDetailList" :row-class-name="rowWmsWarehouseMaterialDetailIndex"
					@selection-change="handleWmsWarehouseMaterialDetailSelectionChange"
					ref="wmsWarehouseMaterialDetail">
					<el-table-column type="selection" width="50" align="center" />
					<el-table-column label="序号" align="center" prop="index" width="50" />
					<el-table-column label="库区" width="150">
						<template #default="scope">
							<el-select v-model="scope.row.whRegionId" placeholder="请输入库区" filterable>
								<el-option v-for="r in regionList" :key="r.id" :value="r.id" :label="r.name">
								</el-option>
							</el-select>
						</template>
					</el-table-column>
					<el-table-column label="库位" prop="whLocationId" width="150">
						<template #default="scope">
							<el-select v-model="scope.row.whLocationId" placeholder="请选择库位">
								<el-option v-for="l in locationList" :key="l.id" :value="l.id" :label="l.name">
								</el-option>
							</el-select>
						</template>
					</el-table-column>
					<el-table-column label="序列号" prop="serialNo" width="150">
						<template #default="scope">
							<el-input v-model="scope.row.serialNo" placeholder="请输入序列号" disabled/>
						</template>
					</el-table-column>
					<el-table-column label="生产日期" prop="productDate" width="240">
						<template #default="scope">
							<el-date-picker clearable v-model="scope.row.productDate" type="date"
								value-format="YYYY-MM-DD" placeholder="请选择生产日期">
							</el-date-picker>
						</template>
					</el-table-column>
					<el-table-column label="生产厂家" prop="manufacturer" width="150">
						<template #default="scope">
							<el-input v-model="scope.row.manufacturer" placeholder="请输入生产厂家" />
						</template>
					</el-table-column>
					<el-table-column label="生产批号" prop="batchNo" width="150">
						<template #default="scope">
							<el-input v-model="scope.row.batchNo" placeholder="请输入生产批号" />
						</template>
					</el-table-column>
					<el-table-column label="现有库存" prop="inventory" width="150">
						<template #default="scope">
							<el-input v-model="scope.row.inventory" placeholder="现有库存" />
						</template>
					</el-table-column>
					<el-table-column label="锁定库存" prop="lockInventory" width="150">
						<template #default="scope">
							<el-input v-model="scope.row.lockInventory" placeholder="请输入锁定库存" disabled/>
						</template>
					</el-table-column>
					<el-table-column label="备注" prop="remark" width="150">
						<template #default="scope">
							<el-input v-model="scope.row.remark" placeholder="请输入备注" />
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

		<!-- 移库对话框（只读） -->
		<el-dialog title="移库" v-model="moveOpen" width="800px" append-to-body>
			<el-descriptions :column="2" border>
				<el-descriptions-item label="编号">{{ moveRow.id }}</el-descriptions-item>
				<el-descriptions-item label="仓库">{{ moveRow.warehouseName }}</el-descriptions-item>
				<el-descriptions-item label="物料编号">{{ moveRow.materialCode }}</el-descriptions-item>
				<el-descriptions-item label="物料名称">{{ moveRow.materialName }}</el-descriptions-item>
				<el-descriptions-item label="物料型号">{{ moveRow.materialModel }}</el-descriptions-item>
				<el-descriptions-item label="物料规格">{{ moveRow.materialSpecification }}</el-descriptions-item>
				<el-descriptions-item label="物料单位">{{ moveRow.materialUnit }}</el-descriptions-item>
				<el-descriptions-item label="物料单价">{{ moveRow.materialPrice }}</el-descriptions-item>
				<el-descriptions-item label="总库存">{{ moveRow.totalInventory }}</el-descriptions-item>
				<el-descriptions-item label="锁定库存">{{ moveRow.freezeInventory }}</el-descriptions-item>
				<el-descriptions-item label="库存上限">{{ moveRow.maxInventory }}</el-descriptions-item>
				<el-descriptions-item label="库存下限">{{ moveRow.minInventory }}</el-descriptions-item>
			</el-descriptions>
			<template #footer>
				<div class="dialog-footer">
					<el-button type="primary" @click="submitMove">确 定</el-button>
					<el-button @click="moveOpen = false">取 消</el-button>
				</div>
			</template>
		</el-dialog>

		<MaterialSelect :open="materialSelectOpen" @onCancel="materialSelectOpen = false"
			@onSelected="handleMaterialSelect"></MaterialSelect>
	</div>
</template>

<script setup name="MaterialInventory">
	import MaterialSelect from "@/components/Material/MaterialSelect"
	
	import {
		listMaterialInfo
	} from "@/api/material/materialInfo";
	import {
		listWarehouse,
		listWarehouseRegion,
		listWareLocation,
		listMaterialInventory,
		getMaterialInventory,
		delMaterialInventory,
		addMaterialInventory,
		updateMaterialInventory,
		exportMaterialInventory
	} from "@/api/material/materialInventory";
	import {
		ElMessageBox
	} from 'element-plus'
	const {
		proxy
	} = getCurrentInstance();















	const moveOpen = ref(false)
	const moveRow = ref({})
	const materialInventoryList = ref([]);
	const wmsWarehouseMaterialDetailList = ref([]);
	const open = ref(false);
	const loading = ref(true);
	const showSearch = ref(true);
	const ids = ref([]);
	const checkedWmsWarehouseMaterialDetail = ref([]);
	const single = ref(true);
	const multiple = ref(true);
	const total = ref(0);
	const title = ref("");
	const data = reactive({
		form: {},
		queryParams: {
			pageNum: 1,
			pageSize: 10,
			materialName: null,
			materialModel: null,
			materialSpecification: null
		},
		rules: {}
	});

	const {
		queryParams,
		form,
		rules
	} = toRefs(data);

	function handleMove(row) {
		moveRow.value = row;
		moveOpen.value = true;

	}

	function submitMove() {
		moveOpen.value = false;
		proxy.$modal.msgSuccess('移库成功')
	}

	/** 查询仓库物料信息列表 */
	function getList() {
		loading.value = true;
		listMaterialInventory(queryParams.value).then(response => {
			materialInventoryList.value = response.rows;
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
			warehouseId: null,
			materialId: null,
			totalInventory: null,
			freezeInventory: null,
			maxInventory: null,
			minInventory: null
		};
		wmsWarehouseMaterialDetailList.value = [];
		proxy.resetForm("materialInventoryRef");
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
		title.value = "添加仓库物料信息";
	}

	/** 修改按钮操作 */
	function handleUpdate(row) {
		reset();
		const _id = row.id || ids.value
		getMaterialInventory(_id).then(response => {
			form.value = response.data;
			wmsWarehouseMaterialDetailList.value = response.data.wmsWarehouseMaterialDetailList;
			open.value = true;
			title.value = "修改仓库物料信息";
		});
	}

	function submitForm() {
		proxy.$refs["materialInventoryRef"].validate(valid => {
			if (valid) {
				form.value.wmsWarehouseMaterialDetailList = wmsWarehouseMaterialDetailList.value;
				if (form.value.id != null) {
					updateMaterialInventory(form.value).then(response => {
						proxy.$modal.msgSuccess("修改成功");
						open.value = false;
						getList();
					});
				} else {
					addMaterialInventory(form.value).then(response => {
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
		proxy.$modal.confirm('是否确认删除仓库物料信息编号为"' + _ids + '"的数据项？').then(function() {
			return delMaterialInventory(_ids);
		}).then(() => {
			getList();
			proxy.$modal.msgSuccess("删除成功");
		}).catch(() => {});
	}

	/** 仓库物料明细序号 */
	function rowWmsWarehouseMaterialDetailIndex({
		row,
		rowIndex
	}) {
		row.index = rowIndex + 1;
	}

	/** 仓库物料明细添加按钮操作 */
	function handleAddWmsWarehouseMaterialDetail() {
		let obj = {};
		obj.whId = "";
		obj.whRegionId = "";
		obj.whLocationId = "";
		obj.serialNo = "";
		obj.productDate = "";
		obj.manufacturer = "";
		obj.batchNo = "";
		obj.inventory = "";
		obj.lockInventory = "";
		obj.remark = "";
		wmsWarehouseMaterialDetailList.value.push(obj);
	}

	/** 仓库物料明细删除按钮操作 */
	function handleDeleteWmsWarehouseMaterialDetail() {
		if (checkedWmsWarehouseMaterialDetail.value.length == 0) {
			proxy.$modal.msgError("请先选择要删除的仓库物料明细数据");
		} else {
			const wmsWarehouseMaterialDetails = wmsWarehouseMaterialDetailList.value;
			const checkedWmsWarehouseMaterialDetails = checkedWmsWarehouseMaterialDetail.value;
			wmsWarehouseMaterialDetailList.value = wmsWarehouseMaterialDetails.filter(function(item) {
				return checkedWmsWarehouseMaterialDetails.indexOf(item.index) == -1
			});
		}
	}

	/** 复选框选中数据 */
	function handleWmsWarehouseMaterialDetailSelectionChange(selection) {
		checkedWmsWarehouseMaterialDetail.value = selection.map(item => item.index)
	}

	/** 导出按钮操作 */
	function handleExport() {
		ElMessageBox.confirm('是否确认导出所有仓库物料信息数据项?', "警告", {
			confirmButtonText: "确定",
			cancelButtonText: "取消",
			type: "warning"
		}).then(function() {
			return exportMaterialInventory(val).then(res => {
				proxy.download(res.msg);
			});
		})
	}

	// 物料的下拉
	const materialOptions = ref([])

	function getmaterialOptions() {
		listMaterialInfo({
			pageNum: 1,
			pageSize: 999
		}).then(res => {
			materialOptions.value = res.rows;
		})
	}

	//仓库的下拉
	const warehouseOptions = ref([])

	function getWarehouseOptions() {
		listWarehouse().then(res => {
			warehouseOptions.value = res.data
		})
	}

	//库区
	const regionList = ref([])

	function getRegionList() {
		listWarehouseRegion().then(res => {
			regionList.value = res.data
		})
	}
	//库位
	const locationList = ref([])

	function getLocationList() {
		listWareLocation().then(res => {
			locationList.value = res.data
		})
	}
	
	const materialSelectOpen = ref(false);
	function handleMaterialSelect(rows){
		// console.log(rows)
		const row = rows[0];
		// console.log(row)
		form.value.materialId = row.id;
		form.value.materialName = row.name;
		materialSelectOpen.value = false
	}
	


	// getmaterialOptions();
	getWarehouseOptions();
	getRegionList();
	getLocationList();
	getList();
</script>
