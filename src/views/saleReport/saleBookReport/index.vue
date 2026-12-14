<template>
	<div class="app-container">
		<el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="68px">
			<el-form-item label="客户名称" prop="customerId">
				<el-select v-model="queryParams.customerId" placeholder="请选择客户" clearable filterable>
					<el-option v-for="c in customerList" :key="c.id" :label="c.name" :value="c.id" />
				</el-select>
			</el-form-item>

			<el-form-item label="合同日期" style="width: 308px;font-weight: bold;">
				<el-date-picker v-model="daterangeSignDate" value-format="YYYY-MM-DD" type="daterange"
					range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
			</el-form-item>

			<el-form-item label="物料名称" prop="materialName">
				<el-input v-model="queryParams.materialName" placeholder="请输入物料名称" clearable @keyup.enter="handleQuery" />
			</el-form-item>

			<el-form-item>
				<el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
				<el-button icon="Refresh" @click="resetQuery">重置</el-button>
			</el-form-item>
		</el-form>

		<el-row :gutter="10" class="mb8">

			<el-col :span="1.5">
				<el-button type="warning" plain icon="Download" @click="handleExport">导出</el-button>
			</el-col>
			<right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
		</el-row>

		<el-table v-loading="loading" :data="info">
			<el-table-column label="合同id" align="center" prop="contractId" />
			<el-table-column label="合同编号" align="center" prop="contractNo" />
			<el-table-column label="客户名称" align="center" prop="customerName" />
			<el-table-column label="合同金额" align="center" prop="contractAmount" />
			<el-table-column label="签订日期" align="center" prop="signDate" width="180">
				<template #default="scope">
					<span>{{ parseTime(scope.row.signDate, '{y}-{m}-{d}') }}</span>
				</template>
			</el-table-column>
		
			<el-table-column label="物料名称" align="center" prop="materialName" />
			<el-table-column label="型号" align="center" prop="materialModel" />
			<el-table-column label="规格" align="center" prop="materialSpecification" />
			<el-table-column label="单价" align="center" prop="price" />
			<el-table-column label="订货数量" align="center" prop="quantity" />
			<el-table-column label="应收金额" align="center" prop="amount" />
			<el-table-column label="退款金额" align="center" prop="returnTotal" />
			
		</el-table>

		<pagination v-show="total>0" :total="total" v-model:page="queryParams.pageNum"
			v-model:limit="queryParams.pageSize" @pagination="getList" />

	</div>
</template>




<script setup>
	import { listCustomer } from "/src/api/sale/customer.js"
	import { ElMessageBox } from "element-plus"
	import {
		listSaleBook,
		exportSaleBook
	} from "/src/api/saleReport/saleBook.js"
	const { proxy } = getCurrentInstance()
	
	const queryParams = reactive({
		pageNum:1,
		pageSize:10,
		customerId: null,
		materialName: null,
		params: {}
	})
	const total = ref(0)
	const info =ref([])
	const customerList = ref([])
	const loading = ref(true)
	const showSearch = ref(true)
	const daterangeSignDate = ref([])
	
	function getList(){
		loading.value = true;


		queryParams.params = {};
		if (null != daterangeSignDate && '' != daterangeSignDate) {
			queryParams.params["beginSignDate"] = daterangeSignDate.value[0];
			queryParams.params["endSignDate"] = daterangeSignDate.value[1];
		}
		

		listSaleBook(queryParams).then(res => {
			// console.log(res)
			info.value = res.rows;
			total.value = res.total;
			loading.value = false;
		})
	}
	
	function getCustomerList(){
		listCustomer({pageNum:1,pageSize:999}).then(res => {
			customerList.value = res.rows;
		})
	}
	

	
	function resetQuery() {
		daterangeSignDate.value = [];
		proxy.resetForm("queryRef");
		handleQuery();
	}
	
	function handleQuery() {
		queryParams.pageNum = 1;
		queryParams.params = {}
		getList();
	}
	
	
	/** 导出按钮操作 */
	function handleExport() {
		ElMessageBox.confirm('是否确认导出所有销售台账数据项?', "警告", {
			confirmButtonText: "确定",
			cancelButtonText: "取消",
			type: "warning"
		}).then(function() {
			return exportSaleBook(queryParams).then(res => {
				proxy.download(res.msg);
			});
		})
	}
	
	getCustomerList();
	getList()
</script>



<style scoped lang="scss">

</style>
