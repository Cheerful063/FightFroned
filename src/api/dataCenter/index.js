import request from '@/utils/request'

//能耗 - 年
export function getOverall(){
	return request({
		url: '/carbonReport/emissionChart/overall',
		method: 'get'
	})
}

//能耗 - 月
export function getMonthData(){
	return request({
		url: '/carbonReport/productPowerReport/month',
		method: 'get'
	})
}