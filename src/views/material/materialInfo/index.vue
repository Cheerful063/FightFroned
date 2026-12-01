<template>
	<div class="app-container">
		<el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="68px">
			<el-form-item label="分类编号" prop="categoryId">
				<el-select v-model="queryParams.categoryId" placeholder="请选择分类编号" clearable>
					<el-option label="请选择字典生成" value="" />
				</el-select>
			</el-form-item>

			<el-form-item label="物料编码" prop="code">
				<el-select v-model="queryParams.code" placeholder="请选择物料编码" clearable>
					<el-option label="请选择字典生成" value="" />
				</el-select>
			</el-form-item>

			<el-form-item label="物料名称" prop="name">
				<el-input v-model="queryParams.name" placeholder="请输入物料名称" clearable @keyup.enter="handleQuery" />
			</el-form-item>
			<el-form-item label="型号" prop="model">
				<el-input v-model="queryParams.model" placeholder="请输入型号" clearable @keyup.enter="handleQuery" />
			</el-form-item>
			<el-form-item label="规格" prop="specification">
				<el-input v-model="queryParams.specification" placeholder="请输入规格" clearable
					@keyup.enter="handleQuery" />
			</el-form-item>
			<el-form-item label="单位" prop="unit">
				<el-input v-model="queryParams.unit" placeholder="请输入单位" clearable @keyup.enter="handleQuery" />
			</el-form-item>
			<el-form-item label="单价" prop="price">
				<el-input v-model="queryParams.price" placeholder="请输入单价" clearable @keyup.enter="handleQuery" />
			</el-form-item>
			<el-form-item label="类型：1成品2原材料" prop="type">
				<el-select v-model="queryParams.type" placeholder="请选择类型：1成品2原材料" clearable>
					<el-option v-for="dict in material_type" :key="dict.value" :label="dict.label"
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
					v-hasPermi="['material:materialInfo:add']">新增
				</el-button>
			</el-col>
			<el-col :span="1.5">
				<el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate"
					v-hasPermi="['material:materialInfo:edit']">修改
				</el-button>
			</el-col>
			<el-col :span="1.5">
				<el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete"
					v-hasPermi="['material:materialInfo:remove']">删除
				</el-button>
			</el-col>
			<el-col :span="1.5">
				<el-button type="warning" plain icon="Download" @click="handleExport"
					v-hasPermi="['material:materialInfo:export']">导出
				</el-button>
			</el-col>
			<right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
		</el-row>

		<el-table v-loading="loading" :data="materialInfoList" @selection-change="handleSelectionChange">
			<el-table-column type="selection" width="55" align="center" />
			<el-table-column label="编号" align="center" prop="id" />
			<el-table-column label="分类编号" align="center" prop="categoryId" />
			<el-table-column label="物料编码" align="center" prop="code" />
			<el-table-column label="物料名称" align="center" prop="name" />
			<el-table-column label="型号" align="center" prop="model" />
			<el-table-column label="规格" align="center" prop="specification" />
			<el-table-column label="单位" align="center" prop="unit" />
			<el-table-column label="单价" align="center" prop="price" />
			<el-table-column label="类型：1成品2原材料" align="center" prop="type">
				<template #default="scope">
					<dict-tag :options="material_type" :value="scope.row.type" />
				</template>
			</el-table-column>
			<el-table-column label="备注" align="center" prop="remark" />
			<el-table-column label="操作" align="center" class-name="small-padding fixed-width">
				<template #default="scope">
					<el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)"
						v-hasPermi="['material:materialInfo:edit']">修改
					</el-button>
					<el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)"
						v-hasPermi="['material:materialInfo:remove']">删除
					</el-button>
				</template>
			</el-table-column>
		</el-table>

		<pagination v-show="total>0" :total="total" v-model:page="queryParams.pageNum"
			v-model:limit="queryParams.pageSize" @pagination="getList" />

		<!-- 添加或修改物料档案对话框 -->
		<el-dialog :title="title" v-model="open" width="1000px" append-to-body>
			<el-form ref="materialInfoRef" :model="form" :rules="rules" label-width="80px">
				<el-form-item label="分类编号" prop="categoryId">
					<el-select v-model="form.categoryId" placeholder="请选择分类编号">
						<el-option label="请选择字典生成" value="" />
					</el-select>
				</el-form-item>
				<el-form-item label="物料编码" prop="code">
					<el-select v-model="form.code" placeholder="请选择物料编码">
						<el-option label="请选择字典生成" value="" />
					</el-select>
				</el-form-item>
				<el-form-item label="物料名称" prop="name">
					<el-input v-model="form.name" placeholder="请输入物料名称" />
				</el-form-item>
				<el-form-item label="型号" prop="model">
					<el-input v-model="form.model" placeholder="请输入型号" />
				</el-form-item>
				<el-form-item label="规格" prop="specification">
					<el-input v-model="form.specification" placeholder="请输入规格" />
				</el-form-item>
				<el-form-item label="单位" prop="unit">
					<el-input v-model="form.unit" placeholder="请输入单位" />
				</el-form-item>
				<el-form-item label="单价" prop="price">
					<el-input v-model="form.price" placeholder="请输入单价" />
				</el-form-item>
				<el-form-item label="类型：1成品2原材料" prop="type">
					<el-select v-model="form.type" placeholder="请选择类型：1成品2原材料">
						<el-option v-for="dict in material_type" :key="dict.value" :label="dict.label"
							:value="dict.value"></el-option>
					</el-select>
				</el-form-item>
				<el-form-item label="备注" prop="remark">
					<el-input v-model="form.remark" type="textarea" placeholder="请输入内容" />
				</el-form-item>
			</el-form>
			<template #footer>
				<div class="dialog-footer">
					<el-button type="primary" @click="submitForm">确 定</el-button>
					<el-button @click="cancel">取 消</el-button>
				</div>
			</template>
		</el-dialog>
	</div>
</template>

<script setup name="MaterialInfo">
	import {
		listMaterialInfo,
		getMaterialInfo,
		delMaterialInfo,
		addMaterialInfo,
		updateMaterialInfo,
		exportMaterialInfo
	} from "@/api/material/materialInfo";
	import {
		ElMessageBox
	} from 'element-plus'
	const {
		proxy
	} = getCurrentInstance();

















	const {
		material_type
	} = proxy.useDict('material_type')













	const materialInfoList = ref([]);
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
			categoryId: null,
			code: null,
			name: null,
			model: null,
			specification: null,
			unit: null,
			price: null,
			type: null,
		},
		rules: {
			categoryId: [{
				required: true,
				message: "分类编号不能为空",
				trigger: "change"
			}],
			code: [{
				required: true,
				message: "物料编码不能为空",
				trigger: "change"
			}],
			name: [{
				required: true,
				message: "物料名称不能为空",
				trigger: "blur"
			}],
			model: [{
				required: true,
				message: "型号不能为空",
				trigger: "blur"
			}],
			specification: [{
				required: true,
				message: "规格不能为空",
				trigger: "blur"
			}],
			unit: [{
				required: true,
				message: "单位不能为空",
				trigger: "blur"
			}],
			price: [{
				required: true,
				message: "单价不能为空",
				trigger: "blur"
			}],
		}
	});

	const {
		queryParams,
		form,
		rules
	} = toRefs(data);

	/** 查询物料档案列表 */
	function getList() {
		loading.value = true;
		listMaterialInfo(queryParams.value).then(response => {
			materialInfoList.value = response.rows;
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
			categoryId: null,
			code: null,
			name: null,
			model: null,
			specification: null,
			unit: null,
			price: null,
			type: null,
			remark: null,
			createBy: null,
			createTime: null,
			updateBy: null,
			updateTime: null
		};
		proxy.resetForm("materialInfoRef");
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
		title.value = "添加物料档案";
	}

	/** 修改按钮操作 */
	function handleUpdate(row) {
		reset();
		const _id = row.id || ids.value
		getMaterialInfo(_id).then(response => {
			form.value = response.data;
			open.value = true;
			title.value = "修改物料档案";
		});
	}

	function submitForm() {
		proxy.$refs["materialInfoRef"].validate(valid => {
			if (valid) {
				if (form.value.id != null) {
					updateMaterialInfo(form.value).then(response => {
						proxy.$modal.msgSuccess("修改成功");
						open.value = false;
						getList();
					});
				} else {
					addMaterialInfo(form.value).then(response => {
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
		proxy.$modal.confirm('是否确认删除物料档案编号为"' + _ids + '"的数据项？').then(function() {
			return delMaterialInfo(_ids);
		}).then(() => {
			getList();
			proxy.$modal.msgSuccess("删除成功");
		}).catch(() => {});
	}

	/** 导出按钮操作 */
	function handleExport() {
		ElMessageBox.confirm('是否确认导出所有物料档案数据项?', "警告", {
			confirmButtonText: "确定",
			cancelButtonText: "取消",
			type: "warning"
		}).then(function() {
			return exportMaterialInfo(val).then(res => {
				proxy.download(res.msg);
			});
		})
	}

	getList();
</script>
