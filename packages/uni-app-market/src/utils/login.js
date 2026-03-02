import AppAPI from "@/api/generated__/App.ts";

export async function isdssd() {
    const res = await AppAPI.getMarketUser();
    const userInfo = res.data
    if (userInfo.distributorCode) {

    }
}


