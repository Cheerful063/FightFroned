import request from '@/utils/request'

export function listSaleBook(query){
	return request({
		url: '/saleReport/saleBookReport/list',
		method: 'get',
		params: query
	})
}

export function exportSaleBook(query){
	return request({
		url: '/saleReport/saleBookReport/export',
		method: 'get',
		params: query
	})
}