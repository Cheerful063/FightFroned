import request from '@/utils/request'
export function listMaterialInventoryDetail(query){
	return request({
		url: '/wmsReport/materialInventoryDetailReport/list',
		method: 'get',
		params: query
	})
}