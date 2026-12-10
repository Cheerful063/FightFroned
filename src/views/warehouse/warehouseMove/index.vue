<template>
	<div class="app-container">
		<el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="68px">
			<el-form-item label="物料" prop="materialName">
				<el-input v-model="queryParams.materialName" placeholder="请输入物料" clearable @keyup.enter="handleQuery" />
			</el-form-item>
			<el-form-item label="批号" prop="batchNo">
				<el-input v-model="queryParams.batchNo" placeholder="请输入批号" clearable @keyup.enter="handleQuery" />
			</el-form-item>
			<el-form-item label="源仓库" prop="sourceWarehouseId">
				<el-select v-model="queryParams.sourceWarehouseId" placeholder="请选择源仓库" clearable>
					<el-option v-for="house in warehouseList" :key="house.id" :value="house.id" :label="house.name">
					</el-option>
				</el-select>
			</el-form-item>
			<el-form-item label="源库区" prop="sourceRegionId">
				<el-select v-model="queryParams.sourceRegionId" placeholder="请选择源库区" clearable>
					<el-option v-for="region in warehouseRegionList" :value="region.id" :key="region.id"
						:label="region.name"></el-option>
				</el-select>
			</el-form-item>
			<el-form-item label="源库位" prop="sourceLocationId">
				<el-select v-model="queryParams.sourceLocationId" placeholder="请选择源库位" clearable>
					<el-option v-for="location in warehouseLocationList" :key="location.id" :value="location.id"
						:label="location.name"></el-option>
				</el-select>
			</el-form-item>

			<el-form-item label="目标仓库" prop="targetWarehouseId">
				<el-select v-model="queryParams.targetWarehouseId" placeholder="请选择目标仓库" clearable>
					<el-option v-for="house in warehouseList" :key="house.id" :value="house.id" :label="house.name">
					</el-option>
				</el-select>
			</el-form-item>
			<el-form-item label="目标库区" prop="targetRegionId">
				<el-select v-model="queryParams.targetRegionId" placeholder="请选择目标库区" clearable>
					<el-option v-for="region in warehouseRegionList" :value="region.id" :key="region.id"
						:label="region.name"></el-option>
				</el-select>
			</el-form-item>
			<el-form-item label="目标库位" prop="targetLocationId">
				<el-select v-model="queryParams.targetLocationId" placeholder="请选择目标库位" clearable>
					<el-option v-for="location in warehouseLocationList" :key="location.id" :value="location.id"
						:label="location.name"></el-option>
				</el-select>
			</el-form-item>
			<el-form-item label="移库时间" style="width: 308px;font-weight: bold;">
				<el-date-picker v-model="daterangeOperateDate" value-format="YYYY-MM-DD" type="daterange"
					range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
			</el-form-item>
			<el-form-item label="执行人" prop="operateUser">
				<el-select v-model="queryParams.operateUser" placeholder="请选择执行人" clearable>
					<el-option v-for="u in userList" :value="u.userId" :key="u.userId" :label="u.nickName"></el-option>
				</el-select>
			</el-form-item>
			<el-form-item>
				<el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
				<el-button icon="Refresh" @click="resetQuery">重置</el-button>
			</el-form-item>
		</el-form>

		<el-row :gutter="10" class="mb8">
			<el-col :span="1.5">
				<!-- <el-button type="primary" plain icon="Plus" @click="handleAdd"
					v-hasPermi="['warehouse:warehouseMove:add']">新增
				</el-button> -->
			</el-col>
			<el-col :span="1.5">
				<el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate"
					v-hasPermi="['warehouse:warehouseMove:edit']">修改
				</el-button>
			</el-col>
			<el-col :span="1.5">
				<el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete"
					v-hasPermi="['warehouse:warehouseMove:remove']">删除
				</el-button>
			</el-col>
			<el-col :span="1.5">
				<el-button type="warning" plain icon="Download" @click="handleExport"
					v-hasPermi="['warehouse:warehouseMove:export']">导出
				</el-button>
			</el-col>
			<right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
		</el-row>

		<el-table v-loading="loading" :data="warehouseMoveList" @selection-change="handleSelectionChange">
			<el-table-column type="selection" width="55" align="center" />
			<el-table-column label="编号" align="center" prop="id" />
			<el-table-column label="单据号" align="center" >
				<template #default="scope">
					<span>无</span>
				</template>
			</el-table-column>
			<el-table-column label="物料" align="center" prop="materialName" />
			<el-table-column label="仓库" align="center" prop="sourceWarehouseName" />
			<el-table-column label="库区" align="center" prop="sourceRegionName" />
			<el-table-column label="库位" align="center" prop="sourceLocationName" />
			<el-table-column label="批号" align="center" prop="batchNo" />
			<el-table-column label="盘点类型" align="center" >
				<template #default="scope">
					<span>移库</span>
				</template>
			</el-table-column>
			<el-table-column label="库存月份" align="center" >
				<template #default="scope">
					<span>{{ getmonth(scope.row.operateDate) }}</span>
				</template>
			</el-table-column>
			<el-table-column label="盘点日期" align="center" prop="operateDate" width="180">
				<template #default="scope">
					<span>{{ parseTime(scope.row.operateDate, '{y}-{m}-{d}') }}</span>
				</template>
			</el-table-column>
			<el-table-column label="负责人" align="center" prop="operateUserName" />
			<el-table-column label="现库存" align="center" prop="moveQuantity" />
			<el-table-column label="实际库存" align="center" prop="moveQuantity" />
			<el-table-column label="原因" align="center" prop="reason" />
			<el-table-column label="目标仓库" align="center" prop="targetWarehouseName" width="110" />
			<el-table-column label="目标库区" align="center" prop="targetRegionName" width="110" />
			<el-table-column label="目标库位" align="center" prop="targetLocationName" width="110" />
			<el-table-column label="状态" align="center" prop="status">
				<template #default="scope">
					<dict-tag :options="move_status" :value="scope.row.status"></dict-tag>
				</template>
			</el-table-column>
			<el-table-column label="操作" align="center" class-name="small-padding fixed-width">
				<template #default="scope">
					<!-- 					<el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)"
						v-hasPermi="['warehouse:warehouseMove:edit']">修改
					</el-button> -->
					<el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)"
						v-hasPermi="['warehouse:warehouseMove:remove']">删除
					</el-button>
				</template>
			</el-table-column>
		</el-table>

		<pagination v-show="total>0" :total="total" v-model:page="queryParams.pageNum"
			v-model:limit="queryParams.pageSize" @pagination="getList" />

		<!-- 添加或修改移库记录对话框 -->
		<!-- 		<el-dialog :title="title" v-model="open" width="1000px" append-to-body>
			<el-form ref="warehouseMoveRef" :model="form" :rules="rules" label-width="80px">
				<el-form-item label="物料档案id" prop="materialId">
					<el-input v-model="form.materialId" placeholder="请输入物料档案id" />
				</el-form-item>
				<el-form-item label="源仓库id" prop="sourceWarehouseId">
					<el-input v-model="form.sourceWarehouseId" placeholder="请输入源仓库id" />
				</el-form-item>
				<el-form-item label="源库区id" prop="sourceRegionId">
					<el-input v-model="form.sourceRegionId" placeholder="请输入源库区id" />
				</el-form-item>
				<el-form-item label="源库位id" prop="sourceLocationId">
					<el-input v-model="form.sourceLocationId" placeholder="请输入源库位id" />
				</el-form-item>
				<el-form-item label="批号" prop="batchNo">
					<el-input v-model="form.batchNo" placeholder="请输入批号" />
				</el-form-item>
				<el-form-item label="目标仓库id" prop="targetWarehouseId">
					<el-input v-model="form.targetWarehouseId" placeholder="请输入目标仓库id" />
				</el-form-item>
				<el-form-item label="目标库区id" prop="targetRegionId">
					<el-input v-model="form.targetRegionId" placeholder="请输入目标库区id" />
				</el-form-item>
				<el-form-item label="目标库位id" prop="targetLocationId">
					<el-input v-model="form.targetLocationId" placeholder="请输入目标库位id" />
				</el-form-item>
				<el-form-item label="移出数量" prop="moveQuantity">
					<el-input v-model="form.moveQuantity" placeholder="请输入移出数量" />
				</el-form-item>
				<el-form-item label="移库时间" prop="operateDate">
					<el-date-picker clearable v-model="form.operateDate" type="date" value-format="YYYY-MM-DD"
						placeholder="请选择移库时间">
					</el-date-picker>
				</el-form-item>
				<el-form-item label="执行人" prop="operateUser">
					<el-input v-model="form.operateUser" placeholder="请输入执行人" />
				</el-form-item>
				<el-form-item label="移库原因" prop="reason">
					<el-input v-model="form.reason" placeholder="请输入移库原因" />
				</el-form-item>
				<el-form-item label="备注" prop="remark">
					<el-input v-model="form.remark" placeholder="请输入备注" />
				</el-form-item>
				<el-form-item label="状态：0未执行1已执行" prop="status">
					<el-radio-group v-model="form.status">
						<el-radio label="1">请选择字典生成</el-radio>
					</el-radio-group>
				</el-form-item>
			</el-form>
			<template #footer>
				<div class="dialog-footer">
					<el-button type="primary" @click="submitForm">确 定</el-button>
					<el-button @click="cancel">取 消</el-button>
				</div>
			</template>
		</el-dialog>
	 -->

	</div>
</template>

<script setup name="WarehouseMove">
	import {
		listUser
	} from "@/api/system/user"
	import {
		listWarehouse
	} from "@/api/warehouse/warehouseInfo.js"
	import {
		listWarehouseRegion
	} from "@/api/warehouse/warehouseRegion.js"
	import {
		listWarehouseLocation
	} from "@/api/warehouse/warehouseLocation.js"
	import {
		listWarehouseMove,
		getWarehouseMove,
		delWarehouseMove,
		addWarehouseMove,
		updateWarehouseMove,
		exportWarehouseMove
	} from "@/api/warehouse/warehouseMove";
	import {
		ElMessageBox
	} from 'element-plus'
	const {
		proxy
	} = getCurrentInstance();






























	const move_status = [{
			label: '未执行',
			value: '0'
		},
		{
			label: '已执行',
			value: '1'
		},
	]

	const warehouseMoveList = ref([]);
	const open = ref(false);
	const loading = ref(true);
	const showSearch = ref(true);
	const ids = ref([]);
	const single = ref(true);
	const multiple = ref(true);
	const total = ref(0);
	const title = ref("");
	const daterangeOperateDate = ref([]);
	const data = reactive({
		form: {},
		queryParams: {
			pageNum: 1,
			pageSize: 10,
			materialId: null,
			sourceWarehouseId: null,
			sourceRegionId: null,
			sourceLocationId: null,
			batchNo: null,
			targetWarehouseId: null,
			targetRegionId: null,
			targetLocationId: null,
			operateDate: null,
			operateUser: null,
		},
		rules: {}
	});

	const {
		queryParams,
		form,
		rules
	} = toRefs(data);

	/** 查询移库记录列表 */
	function getList() {
		loading.value = true;
		queryParams.value.params = {};
		if (null != daterangeOperateDate && '' != daterangeOperateDate) {
			queryParams.value.params["beginOperateDate"] = daterangeOperateDate.value[0];
			queryParams.value.params["endOperateDate"] = daterangeOperateDate.value[1];
		}
		listWarehouseMove(queryParams.value).then(response => {
			warehouseMoveList.value = response.rows;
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
			materialId: null,
			sourceWarehouseId: null,
			sourceRegionId: null,
			sourceLocationId: null,
			batchNo: null,
			targetWarehouseId: null,
			targetRegionId: null,
			targetLocationId: null,
			moveQuantity: null,
			operateDate: null,
			operateUser: null,
			reason: null,
			remark: null,
			status: null
		};
		proxy.resetForm("warehouseMoveRef");
	}

	/** 搜索按钮操作 */
	function handleQuery() {
		queryParams.value.pageNum = 1;
		getList();
	}

	/** 重置按钮操作 */
	function resetQuery() {
		daterangeOperateDate.value = [];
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
		title.value = "添加移库记录";
	}

	/** 修改按钮操作 */
	function handleUpdate(row) {
		reset();
		const _id = row.id || ids.value
		getWarehouseMove(_id).then(response => {
			form.value = response.data;
			open.value = true;
			title.value = "修改移库记录";
		});
	}

	function submitForm() {
		proxy.$refs["warehouseMoveRef"].validate(valid => {
			if (valid) {
				if (form.value.id != null) {
					updateWarehouseMove(form.value).then(response => {
						proxy.$modal.msgSuccess("修改成功");
						open.value = false;
						getList();
					});
				} else {
					addWarehouseMove(form.value).then(response => {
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
		ElMessageBox.confirm('是否确认删除移库记录编号为"' + _ids + '"的数据项？', "警告", {
			confirmButtonText: "确定",
			cancelButtonText: "取消",
			type: "warning"
		}).then(function() {
			return delWarehouseMove(_ids);
		}).then(() => {
			getList();
			proxy.$modal.msgSuccess("删除成功");
		}).catch(() => {});
	}

	/** 导出按钮操作 */
	function handleExport() {
		ElMessageBox.confirm('是否确认导出所有移库记录数据项?', "警告", {
			confirmButtonText: "确定",
			cancelButtonText: "取消",
			type: "warning"
		}).then(function() {
			return exportWarehouseMove(val).then(res => {
				proxy.download(res.msg);
			});
		})
	}

	const warehouseList = ref([])

	function getWarehouseList() {
		listWarehouse().then(res => {
			warehouseList.value = res.data;
		})
	}
	const warehouseRegionList = ref([])

	function getWarehouseRegionList() {
		listWarehouseRegion().then(res => {
			warehouseRegionList.value = res.data;
		})
	}
	const warehouseLocationList = ref([])

	function getWarehouseLocationList() {
		listWarehouseLocation().then(res => {
			warehouseLocationList.value = res.data;
		})
	}

	const userList = ref([])

	function getUSerList() {
		listUser({
			pageNum: 1,
			pageSize: 999
		}).then(res => {
			userList.value = res.rows;
		})
	}

	function getmonth(d) {
		let str = String(d)
		let year = str.split('-')[0]
		let month = str.split('-')[1]
		return year + '-' + month
	}

	getUSerList();
	getWarehouseList();
	getWarehouseRegionList();
	getWarehouseLocationList();
	getList();
</script>
