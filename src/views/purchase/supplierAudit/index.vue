<template>
	<div class="app-container">
		<el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="100px">
			<el-form-item label="供应商名称" prop="name">
				<el-input v-model="queryParams.name" placeholder="请输入供应商名称" clearable @keyup.enter="handleQuery" />
			</el-form-item>
			<el-form-item label="联系人" prop="contact">
				<el-input v-model="queryParams.contact" placeholder="请输入联系人" clearable @keyup.enter="handleQuery" />
			</el-form-item>
			<el-form-item label="申请人" prop="applyUserName">
				<el-input v-model="queryParams.applyUserName" placeholder="请输入申请人" clearable @keyup.enter="handleQuery" />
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
					<el-option v-for="u in userList" :key="u.userId" :label="u.nickName" :value="u.userId"></el-option>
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

		<el-table v-loading="loading" :data="supplierAuditList" >
			
			<el-table-column label="编号" align="center" prop="id" />
			<el-table-column label="供应商名称" align="center" prop="name" />
			<el-table-column label="简称" align="center" prop="shortName" />
			<el-table-column label="公司地址" align="center" prop="addr" />
			<el-table-column label="联系人" align="center" prop="contact" />
			<el-table-column label="联系电话" align="center" prop="contactTel" />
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
						v-hasPermi="['purchase:supplierAudit:edit']">详细
					</el-button>
				</template>
			</el-table-column>
		</el-table>

		<pagination v-show="total>0" :total="total" v-model:page="queryParams.pageNum"
			v-model:limit="queryParams.pageSize" @pagination="getList" />

		<!-- 添加或修改供应商审核对话框 -->
		<el-dialog :title="title" v-model="open" width="1000px" append-to-body>
			<el-form ref="supplierAuditRef" :model="form" :rules="rules" label-width="100px">
				<el-form-item label="供应商名称" prop="name">
					<el-input v-model="form.name" placeholder="请输入供应商名称" disabled />
				</el-form-item>
				<el-form-item label="简称" prop="shortName">
					<el-input v-model="form.shortName" placeholder="暂无" disabled/>
				</el-form-item>
				<el-form-item label="地址" prop="addr">
					<el-input v-model="form.addr" placeholder="暂无" disabled />
				</el-form-item>
				<el-form-item label="电话" prop="tel">
					<el-input v-model="form.tel" placeholder="暂无" disabled/>
				</el-form-item>
				<el-form-item label="开户银行" prop="bank">
					<el-input v-model="form.bank" placeholder="暂无" disabled />
				</el-form-item>
				<el-form-item label="银行账号" prop="account">
					<el-input v-model="form.account" placeholder="暂无" disabled />
				</el-form-item>
				<el-form-item label="税号" prop="taxNo">
					<el-input v-model="form.taxNo" placeholder="暂无" disabled/>
				</el-form-item>
				<el-form-item label="联系人" prop="contact">
					<el-input v-model="form.contact" placeholder="暂无" disabled />
				</el-form-item>
				<el-form-item label="联系电话" prop="contactTel">
					<el-input v-model="form.contactTel" placeholder="暂无" disabled />
				</el-form-item>
				<el-form-item label="供应商分类" prop="type">
					<el-select v-model="form.type" placeholder="暂无" disabled>
						<el-option v-for="dict in scm_supplier_type" :key="dict.value" :label="dict.label"
							:value="dict.value"></el-option>
					</el-select>
				</el-form-item>
				<el-form-item label="供应商等级" prop="level">
					<el-input v-model="form.level" placeholder="暂无" disabled />
				</el-form-item>
				<el-form-item label="申请人" prop="applyUserName">
					<el-input v-model="form.applyUserName" placeholder="暂无" disabled/>
				</el-form-item>
				<el-form-item label="申请时间" prop="applyTime">
					<el-date-picker clearable v-model="form.applyTime" type="date" value-format="YYYY-MM-DD"
						placeholder="暂无" disabled>
					</el-date-picker>
				</el-form-item>
				<el-form-item label="申请状态" prop="applyStatus">
					<el-select v-model="form.applyStatus" placeholder="暂无" disabled>
						<el-option v-for="dict in apply_status" :key="dict.value" :label="dict.label"
							:value="dict.value"></el-option>
					</el-select>
				</el-form-item>
				<el-form-item label="审核人" prop="auditUser">
					<el-input v-model="form.auditUserName" placeholder="暂无" disabled></el-input>
				</el-form-item>
				<el-form-item label="审核时间" prop="auditTime">
					<el-date-picker clearable v-model="form.auditTime" type="date" value-format="YYYY-MM-DD"
						placeholder="暂无" disabled>
					</el-date-picker>
				</el-form-item>
				<el-form-item label="审核状态" prop="auditStatus">
					<el-select v-model="form.auditStatus" placeholder="请选择审核状态" disabled>
						<el-option v-for="dict in audit_status" :key="dict.value" :label="dict.label"
							:value="dict.value"></el-option>
					</el-select>
				</el-form-item>
				<el-form-item label="审核意见" prop="auditComment">
					<el-input v-model="form.auditComment" placeholder="请输入审核意见" />
				</el-form-item>
				<el-form-item label="备注" prop="remark">
					<el-input v-model="form.remark" placeholder="暂无" disabled />
				</el-form-item>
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

<script setup name="SupplierAudit">
	import { ElMessage } from "element-plus"
	import useUserStore from "@/store/modules/user"
	import { listUser } from "@/api/system/user"
	import {
		listSupplierAudit,
		getSupplierAudit,
		delSupplierAudit,
		addSupplierAudit,
		updateSupplierAudit,
		exportSupplierAudit
	} from "@/api/purchase/supplierAudit";
	import {
		ElMessageBox
	} from 'element-plus'
	const {
		proxy
	} = getCurrentInstance();























	const {
		scm_supplier_type
	} = proxy.useDict('scm_supplier_type')










	const {
		apply_status
	} = proxy.useDict('apply_status')






	const {
		audit_status
	} = proxy.useDict('audit_status')







	const supplierAuditList = ref([]);
	const open = ref(false);
	const loading = ref(true);
	const showSearch = ref(true);
	const ids = ref([]);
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
			name: null,
			contact: null,
			applyUser: null,
			applyTime: null,
			applyStatus: null,
			auditUser: null,
			auditTime: null,
			auditStatus: null,
			applyUserName: null
		},
		rules: {}
	});

	const {
		queryParams,
		form,
		rules
	} = toRefs(data);

	/** 查询供应商审核列表 */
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
		if(kw){
			const hit = userList.value.find(u => u.nickName && u.nickName.includes(kw));
			queryParams.value.applyUser = hit ? String(hit.userId) : '-1';
		}else{
			queryParams.value.applyUser = null;
		}
		
		
		listSupplierAudit(queryParams.value).then(response => {
			supplierAuditList.value = response.rows;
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
			supplierNo: null,
			name: null,
			shortName: null,
			addr: null,
			tel: null,
			bank: null,
			account: null,
			taxNo: null,
			contact: null,
			contactTel: null,
			type: null,
			level: null,
			status: null,
			applyUser: null,
			applyTime: null,
			applyStatus: null,
			auditUser: null,
			auditTime: null,
			auditStatus: null,
			auditComment: null,
			remark: null
		};
		proxy.resetForm("supplierAuditRef");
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
		title.value = "添加供应商审核";
	}

	/** 修改按钮操作 */
	function handleUpdate(row) {
		reset();
		const _id = row.id || ids.value
		getSupplierAudit(_id).then(response => {
			form.value = response.data;
			open.value = true;
			title.value = "审核供应商";
		});
	}

	function submitForm() {
		proxy.$refs["supplierAuditRef"].validate(valid => {
			if (valid) {
				if (form.value.id != null) {
					updateSupplierAudit(form.value).then(response => {
						proxy.$modal.msgSuccess("修改成功");
						open.value = false;
						getList();
					});
				} else {
					addSupplierAudit(form.value).then(response => {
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
		proxy.$modal.confirm('是否确认删除供应商审核编号为"' + _ids + '"的数据项？').then(function() {
			return delSupplierAudit(_ids);
		}).then(() => {
			getList();
			proxy.$modal.msgSuccess("删除成功");
		}).catch(() => {});
	}

	/** 导出按钮操作 */
	function handleExport() {
		ElMessageBox.confirm('是否确认导出所有供应商审核数据项?', "警告", {
			confirmButtonText: "确定",
			cancelButtonText: "取消",
			type: "warning"
		}).then(function() {
			return exportSupplierAudit(val).then(res => {
				proxy.download(res.msg);
			});
		})
	}
	
	const userList = ref([])
	
	function getUsers(){
		listUser({pageNum:1,pageSize:999}).then(res => {
			userList.value = res.rows;
		})
	}
	
	
	const userStore = useUserStore();
	function yesPass(){
		form.value.auditStatus = '1';
		form.value.auditTime = proxy.parseTime(new Date());
		form.value.auditUser = userStore.id;
		
		updateSupplierAudit(form.value).then(res => {
			ElMessage.success('审核通过');
			open.value = false;
			getList();
		})
	}
	
	function noPass(){
		form.value.auditStatus = '0';
		form.value.auditTime = proxy.parseTime(new Date());
		form.value.auditUser = userStore.id;
		
		updateSupplierAudit(form.value).then(res => {
			ElMessage.success('已驳回');
			open.value = false;
			getList();
		})
	}
	getUsers();
	getList();
</script>
