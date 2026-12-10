import request from '@/utils/request'
//获取库区（明细表）
export function listWarehouseRegion(){
	return request({
		url: '/material/materialInventory/regionList',
		method: 'get'
	})
}