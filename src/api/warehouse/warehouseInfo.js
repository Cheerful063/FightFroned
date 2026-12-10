import request from '@/utils/request'
//获取仓库列表（修改对话框-下拉）
export function listWarehouse(){
	return request({
		url: '/material/materialInventory/warehouseList',
		method: 'get'
	})
}