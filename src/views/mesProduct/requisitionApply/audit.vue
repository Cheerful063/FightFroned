<template>
	<div class="app-container">
		<el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="100px">
			<el-form-item label="领料单号" prop="serialNo">
				<el-input v-model="queryParams.serialNo" placeholder="请输入领取单号" clearable @keyup.enter="handleQuery" />
			</el-form-item>
			<el-form-item label="领取日期" style="width: 308px;font-weight: bold;">
				<el-date-picker v-model="daterangeRequisitionDate" value-format="YYYY-MM-DD" type="daterange"
					range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
			</el-form-item>
			<el-form-item label="申请人" prop="applyUser">
				<el-select v-model="queryParams.applyUser" placeholder="请选择申请人" clearable>
					<el-option v-for="u in userList" :key="u.userId" :label="u.nickName" :value="u.userId"></el-option>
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

		<el-table v-loading="loading" :data="requisitionApplyList" @selection-change="handleSelectionChange">
			<el-table-column type="selection" width="55" align="center" />
			<el-table-column label="编号" align="center" prop="id" />
			<el-table-column label="领料单号" align="center" prop="serialNo" />
			<el-table-column label="生产计划" align="center" prop="planNo" />
			<el-table-column label="计划排产" align="center" prop="scheduleNo" />
			<el-table-column label="产品" align="center" prop="productName" />
			<el-table-column label="型号" align="center" prop="productModel" />
			<el-table-column label="规格" align="center" prop="productSpec" />
			<el-table-column label="单位" align="center" prop="productUnit" />
			<el-table-column label="领取日期" align="center" prop="requisitionDate" width="180">
				<template #default="scope">
					<span>{{ parseTime(scope.row.requisitionDate, '{y}-{m}-{d}') }}</span>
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
			<el-table-column label="操作" align="center" class-name="small-padding fixed-width">
				<template #default="scope">
					<el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)"
						v-hasPermi="['mesProduct:requisitionApply:edit']">详情
					</el-button>
				</template>
			</el-table-column>
		</el-table>

		<pagination v-show="total>0" :total="total" v-model:page="queryParams.pageNum"
			v-model:limit="queryParams.pageSize" @pagination="getList" />

		<!-- 添加或修改领料单对话框 -->
		<el-dialog :title="title" v-model="open" width="1000px" append-to-body>
			<el-form ref="requisitionApplyRef" :model="form" :rules="rules" label-width="80px">
				<el-form-item label="领料单号" prop="serialNo">
					<el-input v-model="form.serialNo" placeholder="请输入领料单号" disabled="" />
				</el-form-item>
				<el-form-item label="生产计划" prop="planNo">
					<el-input v-model="form.planNo" placeholder="请输入生产计划" disabled="" />
				</el-form-item>
				<el-form-item label="计划排产" prop="scheduleNo">
					<el-input v-model="form.scheduleNo" placeholder="请输入计划排产" disabled="" />
				</el-form-item>
				<el-form-item label="产品" prop="productName">
					<el-input v-model="form.productName" placeholder="请输入产品" disabled="" />
				</el-form-item>
				<el-form-item label="领取日期" prop="requisitionDate">
					<el-date-picker clearable v-model="form.requisitionDate" type="date" value-format="YYYY-MM-DD"
						placeholder="请选择领取日期" disabled="">
					</el-date-picker>
				</el-form-item>
				<el-form-item label="申请人" prop="applyUserName">
					<el-input v-model="form.applyUserName" placeholder="请选择申请人" disabled=""></el-input>
				</el-form-item>
				<el-form-item label="申请时间" prop="applyTime">
					<el-date-picker clearable v-model="form.applyTime" type="date" value-format="YYYY-MM-DD"
						placeholder="请选择申请时间" disabled="">
					</el-date-picker>
				</el-form-item>
				<el-form-item label="申请状态" prop="applyStatus">
					<el-select v-model="form.applyStatus" placeholder="请选择申请状态" disabled="">
						<el-option v-for="dict in apply_status" :key="dict.value" :label="dict.label"
							:value="dict.value"></el-option>
					</el-select>
				</el-form-item>
				<el-form-item label="审核人" prop="auditUser">
					<el-input v-model="form.auditUserName" placeholder="暂无" disabled=""></el-input>
				</el-form-item>
				<el-form-item label="审核时间" prop="auditTime">
					<el-date-picker clearable v-model="form.auditTime" type="date" value-format="YYYY-MM-DD"
						placeholder="请选择审核时间" disabled="">
					</el-date-picker>
				</el-form-item>
				<el-form-item label="审核状态" prop="auditStatus">
					<el-select v-model="form.auditStatus" placeholder="请选择审核状态" disabled="">
						<el-option v-for="dict in audit_status" :key="dict.value" :label="dict.label"
							:value="dict.value"></el-option>
					</el-select>
				</el-form-item>
				<el-form-item label="审核意见" prop="auditComment">
					<el-input v-model="form.auditComment" placeholder="请输入审核意见" />
				</el-form-item>
				<el-form-item label="备注" prop="remark">
					<el-input v-model="form.remark" placeholder="暂无" disabled="" />
				</el-form-item>
				<el-divider content-position="center">领料单物料明细信息</el-divider>

				<el-table :data="mesMaterialRequisitionDetailList"
					:row-class-name="rowMesMaterialRequisitionDetailIndex"
					@selection-change="handleMesMaterialRequisitionDetailSelectionChange"
					ref="mesMaterialRequisitionDetail">
					<el-table-column type="selection" width="50" align="center" />
					<el-table-column label="序号" align="center" prop="index" width="55" />
					<el-table-column label="物料" prop="materialName" >
						<template #default="scope">
							<el-input v-model="scope.row.materialName" placeholder="暂无" readonly="" />
						</template>
					</el-table-column>
					<el-table-column label="需求数量" prop="requireQuantity" >
						<template #default="scope">
							<el-input v-model="scope.row.requireQuantity" placeholder="暂无" readonly=""/>
						</template>
					</el-table-column>
					<el-table-column label="已领数量" prop="receiveQuantity" >
						<template #default="scope">
							<el-input v-model="scope.row.receiveQuantity" placeholder="暂无" readonly=""/>
						</template>
					</el-table-column>
					<el-table-column label="备注" prop="detailRemark" >
						<template #default="scope">
							<el-input v-model="scope.row.detailRemark" placeholder="暂无" readonly=""/>
						</template>
					</el-table-column>
				</el-table>
			</el-form>
			<template #footer>
				<div class="dialog-footer">
					<el-button type="primary" @click="yesPass">通 过</el-button>
					<el-button type="danger" @click="noPass">驳 回</el-button>
					<el-button @click="cancel">取 消</el-button>
				</div>
			</template>
		</el-dialog>
	</div>
</template>

<script setup name="RequisitionApplyAudit">
	import { listUser } from "@/api/system/user"
	import useUserStore from "@/store/modules/user"
	import { ElMessage } from "element-plus"
	import {
		listRequisitionApply,
		getRequisitionApply,
		delRequisitionApply,
		addRequisitionApply,
		updateRequisitionApply,
		exportRequisitionApply
	} from "@/api/mesProduct/requisitionApply";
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
		audit_status
	} = proxy.useDict('audit_status')









	const requisitionApplyList = ref([]);
	const mesMaterialRequisitionDetailList = ref([]);
	const open = ref(false);
	const loading = ref(true);
	const showSearch = ref(true);
	const ids = ref([]);
	const checkedMesMaterialRequisitionDetail = ref([]);
	const single = ref(true);
	const multiple = ref(true);
	const total = ref(0);
	const title = ref("");
	const daterangeRequisitionDate = ref([]);
	const daterangeApplyTime = ref([]);
	const daterangeAuditTime = ref([]);
	const data = reactive({
		form: {},
		queryParams: {
			pageNum: 1,
			pageSize: 10,
			serialNo: null,
			requisitionDate: null,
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

	/** 查询领料单列表 */
	function getList() {
		loading.value = true;
		queryParams.value.params = {};
		if (null != daterangeRequisitionDate && '' != daterangeRequisitionDate) {
			queryParams.value.params["beginRequisitionDate"] = daterangeRequisitionDate.value[0];
			queryParams.value.params["endRequisitionDate"] = daterangeRequisitionDate.value[1];
		}
		if (null != daterangeApplyTime && '' != daterangeApplyTime) {
			queryParams.value.params["beginApplyTime"] = daterangeApplyTime.value[0];
			queryParams.value.params["endApplyTime"] = daterangeApplyTime.value[1];
		}
		if (null != daterangeAuditTime && '' != daterangeAuditTime) {
			queryParams.value.params["beginAuditTime"] = daterangeAuditTime.value[0];
			queryParams.value.params["endAuditTime"] = daterangeAuditTime.value[1];
		}
		listRequisitionApply(queryParams.value).then(response => {
			requisitionApplyList.value = response.rows;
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
			planId: null,
			scheduleId: null,
			productId: null,
			requisitionDate: null,
			applyUser: null,
			applyTime: null,
			applyStatus: null,
			auditUser: null,
			auditTime: null,
			auditStatus: null,
			auditComment: null,
			status: null,
			remark: null
		};
		mesMaterialRequisitionDetailList.value = [];
		proxy.resetForm("requisitionApplyRef");
	}

	/** 搜索按钮操作 */
	function handleQuery() {
		queryParams.value.pageNum = 1;
		getList();
	}

	/** 重置按钮操作 */
	function resetQuery() {
		daterangeRequisitionDate.value = [];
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
		title.value = "添加领料单";
	}

	/** 修改按钮操作 */
	function handleUpdate(row) {
		reset();
		const _id = row.id || ids.value
		getRequisitionApply(_id).then(response => {
			form.value = response.data;
			mesMaterialRequisitionDetailList.value = response.data.mesMaterialRequisitionDetailList;
			open.value = true;
			title.value = "修改领料申请";
		});
	}

	function submitForm() {
		proxy.$refs["requisitionApplyRef"].validate(valid => {
			if (valid) {
				form.value.mesMaterialRequisitionDetailList = mesMaterialRequisitionDetailList.value;
				if (form.value.id != null) {
					updateRequisitionApply(form.value).then(response => {
						proxy.$modal.msgSuccess("修改成功");
						open.value = false;
						getList();
					});
				} else {
					addRequisitionApply(form.value).then(response => {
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
		proxy.$modal.confirm('是否确认删除领料单编号为"' + _ids + '"的数据项？').then(function() {
			return delRequisitionApply(_ids);
		}).then(() => {
			getList();
			proxy.$modal.msgSuccess("删除成功");
		}).catch(() => {});
	}

	/** 领料单物料明细序号 */
	function rowMesMaterialRequisitionDetailIndex({
		row,
		rowIndex
	}) {
		row.index = rowIndex + 1;
	}

	/** 领料单物料明细添加按钮操作 */
	function handleAddMesMaterialRequisitionDetail() {
		let obj = {};
		obj.materialId = "";
		obj.requireQuantity = "";
		obj.receiveQuantity = "";
		obj.detailRemark = "";
		mesMaterialRequisitionDetailList.value.push(obj);
	}

	/** 领料单物料明细删除按钮操作 */
	function handleDeleteMesMaterialRequisitionDetail() {
		if (checkedMesMaterialRequisitionDetail.value.length == 0) {
			proxy.$modal.msgError("请先选择要删除的领料单物料明细数据");
		} else {
			const mesMaterialRequisitionDetails = mesMaterialRequisitionDetailList.value;
			const checkedMesMaterialRequisitionDetails = checkedMesMaterialRequisitionDetail.value;
			mesMaterialRequisitionDetailList.value = mesMaterialRequisitionDetails.filter(function(item) {
				return checkedMesMaterialRequisitionDetails.indexOf(item.index) == -1
			});
		}
	}

	/** 复选框选中数据 */
	function handleMesMaterialRequisitionDetailSelectionChange(selection) {
		checkedMesMaterialRequisitionDetail.value = selection.map(item => item.index)
	}

	/** 导出按钮操作 */
	function handleExport() {
		ElMessageBox.confirm('是否确认导出所有领料单数据项?', "警告", {
			confirmButtonText: "确定",
			cancelButtonText: "取消",
			type: "warning"
		}).then(function() {
			return exportRequisitionApply(val).then(res => {
				proxy.download(res.msg);
			});
		})
	}
	
	const useStore = useUserStore();
	function yesPass(){
		form.value.applyStatus = '2';
		form.value.auditStatus = '1';
		form.value.auditUser = useStore.id;
		form.value.auditTime = proxy.parseTime(new Date())
		
		updateRequisitionApply(form.value).then(res => {
			ElMessage.success('审核通过');
			open.value = false;
			getList();
		})
	}
	
	function noPass(){
		form.value.applyStatus = '2';
		form.value.auditStatus = '0';
		form.value.auditUser = useStore.id;
		form.value.auditTime = proxy.parseTime(new Date())
		
		updateRequisitionApply(form.value).then(res => {
			ElMessage.success('已驳回');
			open.value = false;
			getList();
		})
	}
	
	const userList = ref([])
	function getUserList(){
		listUser({pageNum:1,pageSize:999}).then(res => {
			userList.value = res.rows;
		})
	}
	
	getUserList();
	getList();
</script>
