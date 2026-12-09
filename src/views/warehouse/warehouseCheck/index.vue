<template>
	<div class="app-container">
		<el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="68px">
			<el-form-item label="单据号" prop="serialNo">
				<el-input v-model="queryParams.serialNo" placeholder="请输入单据号" clearable @keyup.enter="handleQuery" />
			</el-form-item>
			<el-form-item label="物料" prop="materialId">
				<el-select v-model="queryParams.materialId" placeholder="请选择物料" clearable>
					<el-option v-for="m in materialInfoList" :key="m.id" :value="m.id" :label="m.name"></el-option>
				</el-select>
			</el-form-item>
			<el-form-item label="仓库" prop="warehouseId">
				<el-select v-model="queryParams.warehouseId" placeholder="请选择仓库" clearable>
					<el-option v-for="house in warehouseList" :value="house.id" :key="house.id" :label="house.name">
					</el-option>
				</el-select>
			</el-form-item>
			<el-form-item label="库区" prop="whRegionId">
				<el-select v-model="queryParams.whRegionId" placeholder="请选择库区" clearable>
					<el-option v-for="region in warehouseRegionList" :key="region.id" :label="region.name"
						:value="region.id"></el-option>
				</el-select>
			</el-form-item>
			<el-form-item label="库位" prop="whLocationId">
				<el-select v-model="queryParams.whLocationId" placeholder="请选择库位" clearable>
					<el-option v-for="location in warehouseLocationList" :key="location.id" :value="location.id"
						:label="location.name"></el-option>
				</el-select>
			</el-form-item>
			<el-form-item label="批号" prop="batchNo">
				<el-input v-model="queryParams.batchNo" placeholder="请输入批号" clearable @keyup.enter="handleQuery" />
			</el-form-item>
			<el-form-item label="盘点类型" prop="checkType">
				<el-select v-model="queryParams.checkType" placeholder="请选择盘点类型" clearable>
					<el-option v-for="dict in wms_check_type" :key="dict.value" :label="dict.label"
						:value="dict.value" />
				</el-select>
			</el-form-item>
			<el-form-item label="库存月份" prop="stockMonth">
				<el-input v-model="queryParams.stockMonth" placeholder="请输入库存月份" clearable @keyup.enter="handleQuery" />
			</el-form-item>
			<el-form-item label="盘点日期" prop="checkDate">
				<el-date-picker clearable v-model="queryParams.checkDate" type="date" value-format="YYYY-MM-DD"
					placeholder="请选择盘点日期">
				</el-date-picker>
			</el-form-item>
			<el-form-item label="负责人" prop="checkUser">
				<el-select v-model="queryParams.checkUser" placeholder="请选择负责人" clearable>
					<el-option v-for="u in userList" :key="u.userId" :value="u.userId" :label="u.nickName"></el-option>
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
					v-hasPermi="['warehouse:warehouseCheck:add']">新增
				</el-button>
			</el-col>
			<el-col :span="1.5">
				<el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate"
					v-hasPermi="['warehouse:warehouseCheck:edit']">修改
				</el-button>
			</el-col>
			<el-col :span="1.5">
				<el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete"
					v-hasPermi="['warehouse:warehouseCheck:remove']">删除
				</el-button>
			</el-col>
			<el-col :span="1.5">
				<el-button type="warning" plain icon="Download" @click="handleExport"
					v-hasPermi="['warehouse:warehouseCheck:export']">导出
				</el-button>
			</el-col>
			<right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
		</el-row>

		<el-table v-loading="loading" :data="warehouseCheckList" @selection-change="handleSelectionChange">
			<el-table-column type="selection" width="55" align="center" />
			<el-table-column label="编号" align="center" prop="id" />
			<el-table-column label="单据号" align="center" prop="serialNo" />
			<el-table-column label="物料" align="center" prop="materialName" />
			<el-table-column label="仓库" align="center" prop="warehouseName" />
			<el-table-column label="库区" align="center" prop="whRegionName" />
			<el-table-column label="库位" align="center" prop="whLocationName" />
			<el-table-column label="批号" align="center" prop="batchNo" />
			<el-table-column label="盘点类型" align="center" prop="checkType">
				<template #default="scope">
					<dict-tag :options="wms_check_type" :value="scope.row.checkType" />
				</template>
			</el-table-column>
			<el-table-column label="库存月份" align="center" prop="stockMonth" />
			<el-table-column label="盘点日期" align="center" prop="checkDate" width="180">
				<template #default="scope">
					<span>{{ parseTime(scope.row.checkDate, '{y}-{m}-{d}') }}</span>
				</template>
			</el-table-column>
			<el-table-column label="负责人" align="center" prop="checkUserName" />
			<el-table-column label="现库存" align="center" prop="inventory" />
			<el-table-column label="实际库存" align="center" prop="actualInventory" />
			<el-table-column label="原因" align="center" prop="reason" />
			<el-table-column label="操作" align="center" class-name="small-padding fixed-width" width="160px">
				<template #default="scope">
					<el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)"
						v-hasPermi="['warehouse:warehouseCheck:edit']">修改
					</el-button>
					<el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)"
						v-hasPermi="['warehouse:warehouseCheck:remove']">删除
					</el-button>
				</template>
			</el-table-column>
		</el-table>

		<pagination v-show="total>0" :total="total" v-model:page="queryParams.pageNum"
			v-model:limit="queryParams.pageSize" @pagination="getList" />

		<!-- 添加或修改盘点单对话框 -->
		<el-dialog :title="title" v-model="open" width="800px" append-to-body>
			<el-form ref="warehouseCheckRef" :model="form" :rules="rules" label-width="80px">
				<!-- <el-form-item label="单据号" prop="serialNo">
					<el-input v-model="form.serialNo" placeholder="请输入单据号" disabled />
				</el-form-item> -->
				<el-form-item label="物料" prop="materialId">
					<!-- <el-select v-model="form.materialId" placeholder="请选择物料编号" style="width: 100%;" >
						<el-option v-for="material in materialInfoList" :key="material.id" :value="material.id" :label="material.name"></el-option>
					</el-select> -->
					<el-input v-model="form.materialName" placeholder="请选择物料编号" readonly>
						<template #append>
							<el-button @click="openMaterialSelect = true">选择</el-button>
						</template>
					</el-input>
				</el-form-item>
				<el-form-item label="仓库" prop="warehouseId">
					<el-select v-model="form.warehouseId" placeholder="请选择仓库编号" style="width: 100%;" disabled>
						<el-option v-for="house in warehouseList" :label="house.name" :value="house.id" :key="house.id">
						</el-option>
					</el-select>
				</el-form-item>
				<el-form-item label="库区" prop="whRegionId">
					<el-select v-model="form.whRegionId" placeholder="请输入库区" style="width: 100%;" disabled>
						<el-option v-for="region in warehouseRegionList" :key="region.id" :value="region.id"
							:label="region.name"></el-option>
					</el-select>
				</el-form-item>
				<el-form-item label="库位" prop="whLocationId">
					<el-select v-model="form.whLocationId" placeholder="请选择库位" style="width: 100%;" disabled>
						<el-option v-for="location in warehouseLocationList" :key="location.id" :value="location.id"
							:label="location.name"></el-option>
					</el-select>
				</el-form-item>
				<el-form-item label="批号" prop="batchNo">
					<el-input v-model="form.batchNo" placeholder="请输入批号" disabled />
				</el-form-item>
				<el-form-item label="盘点类型" prop="checkType">
					<el-select v-model="form.checkType" placeholder="请选择盘点类型" style="width: 100%;" disabled>
						<el-option v-for="dict in wms_check_type" :key="dict.value" :label="dict.label"
							:value="dict.value"></el-option>
					</el-select>
				</el-form-item>
				<el-form-item label="库存月份" prop="stockMonth">
					<el-input v-model="form.stockMonth" placeholder="请输入库存月份" />
				</el-form-item>
				<el-form-item label="盘点日期" prop="checkDate">
					<el-date-picker clearable v-model="form.checkDate" type="date" value-format="YYYY-MM-DD"
						placeholder="请选择盘点日期" style="width: 100%;">
					</el-date-picker>
				</el-form-item>
				<el-form-item label="负责人" prop="checkUser">
					<el-select v-model="form.checkUser" placeholder="请输入负责人" style="width: 100%;">
						<el-option v-for="u in userList" :label="u.nickName" :key="u.userId" :value="String(u.userId)">
						</el-option>
					</el-select>
				</el-form-item>
				<el-form-item label="现库存" prop="inventory">
					<el-input v-model="form.inventory" placeholder="请输入现库存" disabled />
				</el-form-item>
				<el-form-item label="实际库存" prop="actualInventory">
					<el-input v-model="form.actualInventory" placeholder="请输入实际库存" />
				</el-form-item>
				<el-form-item label="原因" prop="reason">
					<el-input v-model="form.reason" placeholder="请输入原因" />
				</el-form-item>
			</el-form>
			<template #footer>
				<div class="dialog-footer">
					<el-button type="primary" @click="submitForm">确 定</el-button>
					<el-button @click="cancel">取 消</el-button>
				</div>
			</template>
		</el-dialog>

		<MaterialSelect :open="openMaterialSelect" @onCancel="openMaterialSelect = false" @onSelected="handleMaterial">
		</MaterialSelect>

	</div>
</template>

<script setup name="WarehouseCheck">
	import {
		listMaterialInventory,
		getMaterialInventory
	} from "@/api/material/materialInventory"
	import MaterialSelect from "@/components/Material/MaterialSelect"
	import {
		listMaterialInfo
	} from "@/api/material/materialInfo"
	import {
		listWarehouse,
		listWarehouseRegion,
		listWareLocation
	} from "@/api/wmsApply/replenishApply"
	import {
		listUser
	} from "@/api/system/user"
	import {
		listWarehouseCheck,
		getWarehouseCheck,
		delWarehouseCheck,
		addWarehouseCheck,
		updateWarehouseCheck,
		exportWarehouseCheck
	} from "@/api/warehouse/warehouseCheck";
	import {
		ElMessageBox
	} from 'element-plus'
	const {
		proxy
	} = getCurrentInstance();















	const {
		wms_check_type
	} = proxy.useDict('wms_check_type')














	const openMaterialSelect = ref(false)
	const warehouseCheckList = ref([]);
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
			serialNo: null,
			materialId: null,
			warehouseId: null,
			whRegionId: null,
			whLocationId: null,
			batchNo: null,
			checkType: null,
			stockMonth: null,
			checkDate: null,
			checkUser: null,
		},
		rules: {
			materialId: [{
				required: true,
				message: "物料编号不能为空",
				trigger: "change"
			}],
			stockMonth: [{
				required: true,
				message: "库存月份不能为空",
				trigger: "blur"
			}],
			actualInventory: [{
				required: true,
				message: "实际库存不能为空",
				trigger: "blur"
			}],
		}
	});

	const {
		queryParams,
		form,
		rules
	} = toRefs(data);

	/** 查询盘点单列表 */
	function getList() {
		loading.value = true;
		listWarehouseCheck(queryParams.value).then(response => {
			warehouseCheckList.value = response.rows;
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
			materialId: null,
			warehouseId: null,
			whRegionId: null,
			whLocationId: null,
			batchNo: null,
			checkType: null,
			stockMonth: null,
			checkDate: null,
			checkUser: null,
			inventory: null,
			actualInventory: null,
			reason: null,
			materialName: null,
			checkUserName: null
		};
		proxy.resetForm("warehouseCheckRef");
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
		title.value = "添加盘点信息";
	}

	/** 修改按钮操作 */
	function handleUpdate(row) {
		reset();
		const _id = row.id || ids.value
		getWarehouseCheck(_id).then(response => {
			form.value = response.data;
			open.value = true;
			title.value = "修改盘点信息";
		});
	}

	function submitForm() {
		proxy.$refs["warehouseCheckRef"].validate(valid => {
			if (valid) {
				if (form.value.id != null) {
					updateWarehouseCheck(form.value).then(response => {
						proxy.$modal.msgSuccess("修改成功");
						open.value = false;
						getList();
					});
				} else {
					addWarehouseCheck(form.value).then(response => {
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
		ElMessageBox.confirm('是否确认删除盘点信息编号为"' + _ids + '"的数据项？', "警告", {
			confirmButtonText: "确定",
			cancelButtonText: "取消",
			type: "warning"
		}).then(() => {
			return delWarehouseCheck(_ids)
		}).then(() => {
			getList();
			proxy.$modal.msgSuccess("删除成功");
		}).catch(() => {});
	}

	/** 导出按钮操作 */
	function handleExport() {
		ElMessageBox.confirm('是否确认导出所有盘点单数据项?', "警告", {
			confirmButtonText: "确定",
			cancelButtonText: "取消",
			type: "warning"
		}).then(function() {
			return exportWarehouseCheck(val).then(res => {
				proxy.download(res.msg);
			});
		})
	}

	const materialInfoList = ref([])
	const warehouseList = ref([])
	const warehouseRegionList = ref([])
	const warehouseLocationList = ref([])
	const userList = ref([])

	function getMaterialInfoList() {
		listMaterialInfo({
			pageNum: 1,
			pageSize: 999
		}).then(res => {
			materialInfoList.value = res.rows;
		})
	}

	function getWarehouseList() {
		listWarehouse().then(res => {
			warehouseList.value = res.data;
		})
	}

	function getWarehouseRegionList() {
		listWarehouseRegion().then(res => {
			warehouseRegionList.value = res.data;
		})
	}

	function getWarehouseLocationList() {
		listWareLocation().then(res => {
			warehouseLocationList.value = res.data;
		})
	}

	function getUserList() {
		listUser({
			pageNum: 1,
			pageSize: 999
		}).then(res => {
			userList.value = res.rows;
		})
	}

	function handleMaterial(rows) {
		// console.log(rows)
		// console.log(rows[0])
		const row = rows[0]
		form.value.materialId = row.id;
		form.value.materialName = row.name;
		//清空依赖字段 （防止已经存在的字段污染数据）
		form.value.warehouseId = null;
		form.value.whRegionId = null;
		form.value.whLocationId = null;
		form.value.batchNo = null;
		form.value.inventory = null;
		//查库存表 目的：带回仓库
		listMaterialInventory({materialId :row.id,pageNum:1,pageSize:999}).then(res => {
			const whouse = res.rows[0]
			// console.log(whouse)
			form.value.warehouseId = whouse.warehouseId;
		//查明细表 获取 库区 库位 批号 现库存
			getMaterialInventory(whouse.id).then(res => {
				// console.log(res.data)
				const detail = res.data.wmsWarehouseMaterialDetailList[0]
				if(!detail) return
				// console.log(detail)
				form.value.whRegionId = detail.whRegionId;
				form.value.whLocationId = detail.whLocationId;
				form.value.batchNo = detail.batchNo;
				form.value.inventory = detail.inventory;
			})
		
		})
		openMaterialSelect.value = false;
	}


	getUserList();
	getMaterialInfoList();
	getWarehouseList();
	getWarehouseRegionList();
	getWarehouseLocationList();
	getList();
</script>
