const fs = require("fs")
const path = require("path")
const parse = require("@babel/parser")
const traverse = require("@babel/traverse").default
const types = require("@babel/types")
const {scope} = require("@babel/traverse/lib/cache");
const generator = require("@babel/generator").default

const js_code = fs.readFileSync(path.join(__dirname, "encode.js"), {encoding: "utf-8"})
let ast = parse.parse(js_code)

function a1_0x36bc() {
    var _0x464142 = ['AgfZt3DUuhjVCgvYDhK', 'x19LEhbVCNrtDgfY', 'x19JBgfZC1bYAxzHDgvgAwvSzfnLDa', 'zNvUy3rPB24', 'ChjVDg90ExbL', 'CMv0DxjU', 'BMv4Da', 'y2fSBa', 'zg9Uzq', 'Cg9W', 'zgvMAw5LuhjVCgvYDhK', 'u3LTyM9SlML0zxjHDg9YigLZig5VDcbKzwzPBMvKlG', 'AxrLCMf0B3i', 'DMfSDwu', 'zxjYB3i', 'ChvZAa', 'CMf3', 'y3jLyxrL', 'zgvMyxvSDa', 'uhjPDMf0zsbTzxrOB2qGAxmGBM90ihDYAxrHyMXL', 'y29SBgvJDa', 'zgf0yq', 'vu5jrevoveLgsuve', 'y2fSBgjHy2S', 'C3rHCNrfDMvUDa', 'BgvUz3rO', 'zxzLBNrdEwnSzxm', 'y29UDgv4Da', 'CMfUzg9T', 'zg9JDw1LBNrfBgvTzw50', 'CgfYzw50tM9Kzq', 'CMvTB3zLq2HPBgq', 'A2v5Dxa', 'AM9PBG', 'Dg9W', 'C2nYB2XSwa', 'z2v0', 'zw5JB2rL', 'zNjVBunOyxjdB2rL', 'quXqsefcrvq', 'A2v5v2fZuhjLC3nLza', 'z2v0vgLTzq', 'y2HLy2TZDw0', 'ChjLzMLSBgvK', 'x19LEhrLBMrZ', 'AwrbBwf6B25pyMz1C2nHDgu', 'CgX1z2LUCW', 'zgvZy3jPChrPB24', 'yw1HEM9Urg9T', 'x19HD2fPDgvY', 'DhjHBNnMB3jTq3LJBgvZ', 'zw5KrxzLBNruAw1L', 'y3jLyxrLrwXLBwvUDa', 'u1DdDgWUu1DdDgW', 'u2HVy2T3yxzLrMXHC2G', 'EZq0qKjbodqWlundnteTmtfdrI1bquzbltaWqueWmei2mde1q30', 'E0rfnefgm0iWluy0rdqTmtfemY1cndfbltaWntbeqtjfnKmYmx0', 'EZq0qKjbodu1lundnteTmtfdrI1bquzbltaWqueWmei2mde1rN0', 'yMvOyxzPB3i', 'y29UDgfPBMvY', 'q29TCg9Uzw50suq', 'yMLUzev2zw50q3LJBgvuzwXLBwv0CNK', 'Dg91y2HLBMq', 'tufyx0fhrv9trunptKrt', 'C3rVCMfNzq', 'qLvgrKvsx0Tfwq', 'yNvMzMvY', 'rvndqvbfrf9dsefsqunurvjt', 'ANnVBKvUy29Kzxi', 'x19LC01VzhvSzq', 'D3jHCeTLEq', 'y3j5ChrV', 'Dg9htvrtDhjPBMC', 'zM9YBq', 'DgLTzvn1yM1PDhrLza', 'zgv0zwn0twvKAwfuExbLrgLZy3jLCgfUy3K', 'suzsqu1f', 'zgv0zwn0swzYyw1LrxzHC2LVBG', 'q1jdx0nbtenvtefut1i', 'DgLTzq', 'y29Z', 'z2vUzxjHDgvjzgvUDgLMAwvY', 'u1rpuKfhrv9lrvK', 'z2vZ', 'surmrv9qsu5hx0vwru5ux1rzueu', 'y29SBgvJDerHDge', 'z2v0ugfYyw1LDgvY', 'DgvSzw1LDhj5q29SBgvJDg9YCW', 'zw1HAwW', 'u2LTCgXPzMLLzcbbCMfIAwm', 'qMLJA2HHBsbty3jPChqGt25L', 'rgf1BLbLBMG', 's296DwTHieDVDgHPyYbqCM8Gtq', 'svnpq1qY', 'qMfUA0DVDgHPyYbnzcbcva', 'v1nux0n6zwm', 'sw5MB3jTywWGuM9Tyw4', 'q2fSAxn0BYbnva', 'q2fZDgvSBgfY', 'qM9VA3nOzwXMifn5BwjVBca3', 't0nsluiGmtaGqLq', 'qMvYBMfYzcbnvcbdB25Kzw5Zzwq', 'qxjPywWGqMXHy2S', 'qwrVyMuGu29UzYbtDgqGta', 'thvJAwrHiejYAwDODa', 'r2LNAq', 'vgLTzxmGtMv3ifjVBwfUifrvuG', 'qxjUBYbqCM8Gu21IzcbtBvrLEhq', 'q29TBwvYy2LHBfbPieju', 'rgvJB3i', 'r2vUDgL1BsbcB29RiejHC2LJ', 'u3DPCZCYmsbczenUt3vSieju', 'vgvJAg5Py0jVBgq', 'txLYAwfKifDLyIbqCM8', 's296DwTHie1PBMnOBYbqCJzoiei', 'svnpq1a', 's296DwTHie1PBMnOBYbqCM8GruW', 'tw9UB3r4Da', 'r2vVCMDPyq', 'r3jLzwTt', 'sNvPy2uGsvrd', 'uhjVEhKGnG', 'q2HHCgfYCMfSifbYBYbmAwDODa', 'q3vYBhOGtvq', 'wLDbzg9Izuy', 'qMLYy2GGu3rK', 's296DwTHie1PBMnOBYbqCJzoievm', 'qwrVyMuGqxjHyMLJ', 'r2fYyw1VBMqGuhjLBxiGuhjVifnTyMq', 'rM9YDgu', 'qMLJA2HHBsbty3jPChqGuhjVifnLBwLIB2XK', 'vMXHzgLTAxiGu2nYAxb0', 'q2fSAwzVCM5Pyw4GrKi', 'q29UC3rHBNrPyq', 'r2LKzhL1CcbtDgq', 'rwXLCgHHBNq', 'qxjPywWGtMfYCM93', 'rxjHCYbnzwrPDw0Gsvrd', 'r2fYyw1VBMqGuhjLBxiGuhjV', 'qM9KB25Pie1uienVBMrLBNnLza', 't0nsieeGrxH0zw5Kzwq', 'u3rLBMnPBa', 'C3r5Bgu', 'BgLZDe5Vzgvjza', 'zxjYB3jZ', 'EwvZ', 'DhjHBNnMB3jTm2q', 'q1ntx1bsruzjwevt', 'Dg9vChbLCKnHC2u', 'x19Nzw5LCMf0B3i', 'y2fUDMfZ', 'CMDIkdi1nsWWldi1nsK', 'AxnqB2LUDeLUugf0Aa', 'zM9UDa', 'yMX1zq', 'v0fstG', 'DwvmB2DfCNjVCG', 'x18KD2vIzhjPDMvYqxn5BMnfEgvJDxrVCG', 'x1DfqKrssvzfuL9ftevnx0nbq0Hf', 'yxv0BW', 'ueHbtLrptv9xsu5et1DFufjpuevsveLfuW', 'D2vIA2L0qxvKAw9dB250zxH0', 'qxvKAw9dB250zxH0', 'B25HDwrPB3bYB2nLC3m', 'B3nJAwXSyxrVCG', 'z2v0rMXVyxrgCMvXDwvUy3LeyxrH', 'ywjZ', 'u2vSzwn0B3jrDwvYAwvY', 'rxzLBNrmAxn0zw5LCG', 'q1jdmZjdywXJDwXHDg9Y', 'sw5nzw1VCNLcDwzMzxi', 'D2LUzg93', 'qujdrevgr0HjsKTmtu5puffsu1rvvLDywvPHyMnKzwzNAgLQA2XTBM9WCxjZDhv2D3H5EJaXmJm0nty3odKRlW', 'y2HHCKnVzgvbDa', 'y2HHCKf0', 'sgv4rw5JB2rLCG', 'rLDdsu1pyMPLy3rfBMnVzgvY', 'AwrSzunHBgXIywnRq2fSBgvK', 'DxnMBgv4', 'l2fWlW', 'z2v0uMf3sg9ZDg5HBwu', 'C2nOzw1Hv2L0AenVBg9U', 'Dg9tDhjPBMC', 'CMvKDwnL', 'u3rHDgLJrgf0yunVBgXLy3rVCG', 'rLDdsu1qCM9Hy3rPDMvdywnOAw5Nq29SBgvJDg9Y', 'qxvKAw9gAw5NzxjWCMLUDenVBgXLy3rVCG', 'qwn0AxzLu2v0DxbqBhvNAw5dB2XSzwn0B3i', 'rM9YBu1LDgHVzenVBgXLy3rVCG', 'sw5ZDgfUDenVBgXLy3rVCG', 'twf0AezPBMDLCNbYAw50q29SBgvJDg9Y', 'mdeYmZq1nJC4owfIy2rLzG', 'C3bSAxq', 'zxHWB3j0CW', 'Ag9ZDg5HBwu', 'zwr1', 'C2XPy2u', 'AxnjCa', 'qMfUzhDPzhrOignOywXSzw5Nzsa', 'wwvczgW', 'yLnrA3m', 'vKD6uwO', 'vKXdCwi', 'vvz4vfi', 'CMvQzwn0', 'wNfIzvm', 'Eu1xyNa', 'ELv5CLO', 'CeX4Cva', 'qLzSBfi', 'AgfZAgnHC2HtAgeY', 'C2vUDa', 'z0LjzuO', 'tfH4BKK', 'zgLMzMLJDwX0Eq', 'svnit0C', 'zuTRwMS', 'rxz4CgC', 'vujJEfa', 'z2v0vwLUDdmY', 'xZb4mMyYzwy3', 'wuPhrei', 'ENbgrMu', 'CeLpCxbk', 'mteXma', 'DhHIs3iYrW', 'qK1MsueZAq', 'DtfiCen4Eq', 'DwvUC0eWzq', 'DNv6C3f3Dq', 'CMvYzxeZtW', 'qZnMChL2sW', 'BvPPnw90BvDTDvrJDgHQzhjH', 'rxzSCM8', 'y3vYCMvUDfnJCMLWDa', 'EtjisejNweXcturmEfC', 'Bg9N', 'CNzUu00', 'rMryt3O', 'Aw5WDxq', 'AgPjsM8', 'wNL2rxG', 'DgzjBeu', 'BgfIzwW', 'qKj0rKO', 'Dej6Cum', 'B1jxy0q', 'mZDHota4nZG2ytzHnJDM', 'DMvYAwz5', 'qZnYmuf2Eq', 'q3C5AuqZtW', 'qwresw1NBtbUwMjnBwe', 'q01eqxDOyq', 'DhDMngLNBK95D1HtENe', 'EMm0r3vNweX5Eg5mAwe', 'rgHQnwLNzK55D0XvAxe', 'q3CXtxroEq', 'qZjiuhPoCq', 're1Mu0r3Dq', 'qZi5u0r4CLbcmJvgEMe', 'EJi1sxv2rW', 'BeK0vwLJrW', 'ENHYshPNzJb5Cq', 'vgfysxK', 'q21cEMS', 'AwvmAe0', 'zvzRzxK', 'CMvMCMvZAcb0AguGCgfNzsb0BYb0CNKGywDHAw4H', 'yw16BI1JAgfSBa', 'y29SB3i', 'qxDjt0y', 't3Hgyuq', 'tMv0D29YAYbYzxnWB25Zzsb3yxm', 'zMzXC00', 'EgjZCNm', 'z29RDvbYB3bZ', 'vMTdq2e', 'C29SDxrPB24', 'C3rHDhvZ', 'tM9Uzq', 'C2v0vgLTzq', 'se1bshu', 'y29VA2LL', 's0XgBKm', 'Ahr0Chm6', 'CMvZCg9UC2u', 'zeXNtg0', 'z01trKS', 'qw51AuK', 'C3vIDgXL', 'uMjkBfm', 'ELv5wg0', 'D0PKBfq', 'BwfYz2LU', 'uLvgswe', 'Dhj5CW', 'qujOuK0', 'yw1Ss2m', 'zK9QAeS', 'y29Uy2f0', 'CgfYC2u', 'uNrhEKy', 'C3zoyxC', 'DKv5rfC', 'yxDZD2fMx3rVA2vUx3jLzNjLC2HFDgLTzxn0yw1W', 'qKrIz1O', 'z2v0sxrLBq', 'vvblzwC', 'B0H5wvO', 'v250qMW', 'CwzdCKW', 'v0rOBvi', 'y2fUvxnLtg9JywXtDg9YywDL', 'Avb1BNq', 'DgXnzvu', 'CLHZv0O', 'qwzTAvK', 'wgH4ENC', 'AxP2uNrR', 'wM9LEq', 'DgvSzw1LDhj5ra', 'rfb3z20', 'sejdq3a', 'q29MreW', 'z2v0q2HLy2TZDw0', 'BuPTCgy', 'y2jozMq', 'sefksfu', 'txjXufy', 'q0XHs24', 'B3riwwG', 'ALn3Dhu', 'z2v0twv0CMLJCW', 'DJbyBxDNma', 'EMC5vxPX', 'ChjVzMLSzq', 'qxHUuerNtfzcthjqqNe', 'BwfW', 'twLSBgLZzwnVBMrZ', 'nNW0FdeZFdf8mtj8oxWWFdv8ohWZFdeWFdj8n3WXmq', 'Au14ufa', 'wvfAsuG', 'EeD5r0q', 'Aw1L', 'q2flt00', 'vfnKEfe', 'qxv0BW', 'q2fUDMfZ', 'C2HPzNq', 'sw52ywXPzcbOzxG', 'q21oAhe', 'qKvMtLa', 'wunly3y', 'sK9Tzg0', 'suLUsuy', 'A0v5s3G', 'u25XwvK', 'vLnkyMO', 's3rzBwi', 'qwHfCg8', 'nMy3mwe1mtjImwuWmZvLywfIntnKogjLnZmXmJbKm2zInJHHmgnHmZq2yJK1nJbHywiZztvJzgy3ntnKnwu5oa', 'vxvWqwq', 'DgPfzfy', 'uLzTALi', 'ntu2ztCZnZu3ma', 'thzHELK', 'C3rYAw5NAwz5', 'Bwjlr28', 'vgzZELi', 'xZb4mMeZnwjM', 'z2v0uMfUzg9TvMfSDwvZ', 'shHLCwy', 'xZb4mtiWotuX', 'sxHNAxK', 'y2LWAgvYDgv4DdOG', 'sMHkq1Lx', 'BLPTng50CvLUzuqWEu1UsxjH', 'Eu1MwNP0EtbYDZvkqLC', 'q2Dysef3ntb6EeGW', 'De05Burnma', 'EMH6vxyYma', 'qZj2vurH', 'ENC1sKiYCKW', 'C3C1mNL3wfb6y2jpENe', 'EK52vxKZCLbcmJq', 'C2HYvhOWsW', 'rgHQnunx', 'Bxr5mM1Osgr5D3PzELC', 'Aw5KzxHpzG', 'C0jAD1LJ', 'A0jyCfi', 'sNLxy08', 's0rkA3u', 'vvrgoevUy29Kzxi', 'uxjMwgi', 'vxvJwMe', 'sMXXAem', 'u2neuuy', 'y29UC3rYDwn0B3i', 'y2HHBgXLBMDLvW', 're5eruS', 'u2LNBMfSrw5JCNLWDgLVBLrPBwu', 'sLbLvue', 'AxzuzeK', 'Aw5PDgLHBgL6yxrPB25fCNjVCNm', 'Bwv0CMLJCW', 'BM93', 'C3rVCa', 'qNjVD3nLCKnVBgXLy3rVCG', 'sfnkuKO', 'wvnQvfG', 'DKT2vujnma', 'rgDitejh', 'Eti5u0jNDKPeyq', 'DwzQEKnLoa', 'DwHQvNPntfn6EgLvq1C', 'DMvqDxiXzq', 'Etbmm3iZAq', 'q012mer4ALu', 'DgHLBG', 'zM5tC2O', 'DgHYB3C', 'ugDQuwq', 'C1fqwfG', 'DKLzC1C', 'yxjY', 'ALnmsha', 'C2nOzwr1Bgu', 'B2rlww5KsZjTz3zID2HYmKfx', 'CZbYu3D2Dq', 'Bxrhmg1AAtrctvroENDunq', 'D0XivhvoAq', 'whbjwLu', 'BwvvAeS', 'vwfcquq', 'Dg9Rzw4', 'mhWXFdj8nhWZ', 'AgnSzwi', 'uMHSCMO', 'u3vYA2G', 'A2HTBe8', 'qK05mW', 'DNvUDxLnBq', 'ExHIv0jOsW', 'CtjisejNweXcturmDvC', 'ENzeEhDnDq', 'EMvYDeeYma', 'CZfmDhjmyq', 'ruTUCKj2sW', 'Ddb2nND1na', 'qMDMwKrLzJbez3zuq2e', 'qJnIwG', 'C3DmnxPLDq', 'qxHYExf3vW', 'EtjMu0jH', 'rwD2sKr4CLbcmJv1qxe', 'Dxvyzxf3uW', 'DhD6vhPLqW', 'CMC1s3nMsW', 'DK5Iu0j2qW', 'ENy5serOCKXcEgiWq1C', 'qtj2vq', 'yNvPBgrwzxjPzNLqCM9WCYGP', 'wffnB2G', 'rxHPC3rPBMDuB2TLBKzVDw5K', 'tNzJwvq', 'vvv6uK0', 'Au5trgi', 'q291BNq', 'uezKEfe', 'r0DYvxm', 'q2HHBgXLBMDLrxHWAxjLzfjLDhj5qNvJA2v0', 'sw5WDxrZqxbPtgf0zw5JEq', 'CMv0CMLLCW', 'wLHluKm', 'zw5lyvy', 'zM91BMqGDw5ZDxbWB3j0zwqGy2G', 'A2TtBeO', 'C2rlEMO', 'Bw1cwuS', 'yxDZD2fMx2nHChrJAgfFC29SDMvFDgLTzxn0yw1W', 'DMzqwvm', 's2fLAuy', 'EhfhuLu', 'ywnXDwLYzvrVAW', 'y2HHBgXLBMDLx3r5Cgu', 'BwvTB3j5', 'DfrPBwvZDgfTCa', 'yxr0zw1WDhm', 'Dfjst2m', 'xZb4mZC5mdjJ', 'xZb4ndrIywmW', 'DNjRzMPf', 'v0LIzxi', 'Bez4rK4', 'l3zVDwnOzxi', 'qvjZqui', 'B09xqMm', 'CgLuwhG', 'ANnVBG', 'r0DOqMq', 'vNLRzMi', 'txrwreK', 'rvnrzfm', 'C1HOsMy', 'AhjLzG', 'y1j5A2m', 'Ag9ZDa', 'A05ICwq', 'vxDsANC', 'DefQugS', 'BgfZDfjLzNjLC2G', 'werNrKG', 'ChjYrKC', 'AgfZvg9Rzw4', 'CvzVu0K', 'y3jPChq'];
    a1_0x36bc = function () {
        return _0x464142;
    };
    return a1_0x36bc();
}

function a1_0x308a(_0x36bc96, _0x308a60) {
    var _0x101316 = a1_0x36bc();
    return a1_0x308a = function (_0x38c250, _0x34d9e0) {
        _0x38c250 = _0x38c250 - 0x0;
        var _0x7f1f43 = _0x101316[_0x38c250];
        if (a1_0x308a['XefDlR'] === undefined) {
            var _0xcf4cbe = function (_0x469a5f) {
                var _0x2c5d05 = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+/=';
                var _0x2ba1a2 = '';
                var _0x485ba7 = '';
                for (_0x408f1b = 0x0, _0x19ed24 = 0x0, void 0; _0x494cae = _0x469a5f['charAt'](_0x19ed24++); ~_0x494cae && (_0x344f9f = _0x408f1b % 0x4 ? _0x344f9f * 0x40 + _0x494cae : _0x494cae, _0x408f1b++ % 0x4) ? _0x2ba1a2 += String['fromCharCode'](0xff & _0x344f9f >> (-0x2 * _0x408f1b & 0x6)) : 0x0) {
                    var _0x408f1b;
                    var _0x344f9f;
                    var _0x494cae;
                    var _0x19ed24;
                    _0x494cae = _0x2c5d05['indexOf'](_0x494cae);
                }
                for (_0x5c10a1 = 0x0, _0x4995bc = _0x2ba1a2['length'], void 0; _0x5c10a1 < _0x4995bc; _0x5c10a1++) {
                    var _0x5c10a1;
                    var _0x4995bc;
                    _0x485ba7 += '%' + ('00' + _0x2ba1a2['charCodeAt'](_0x5c10a1)['toString'](0x10))['slice'](-0x2);
                }
                return decodeURIComponent(_0x485ba7);
            };
            a1_0x308a['DingGO'] = _0xcf4cbe, _0x36bc96 = arguments, a1_0x308a['XefDlR'] = !![];
        }
        var _0x9572c = _0x101316[0x0];
        var _0x57b312 = _0x38c250 + _0x9572c;
        var _0x1c641f = _0x36bc96[_0x57b312];
        return !_0x1c641f ? (_0x7f1f43 = a1_0x308a['DingGO'](_0x7f1f43), _0x36bc96[_0x57b312] = _0x7f1f43) : _0x7f1f43 = _0x1c641f, _0x7f1f43;
    }, a1_0x308a(_0x36bc96, _0x308a60);
}

traverse(ast, {
    VariableDeclaration(path) {
        var {node} = path
        if (node.declarations.length > 1) {
            var res = node.declarations.map(fucl => {
                return types.variableDeclaration(node.kind, [fucl])
            })
            path.replaceWithMultiple(res)
        }
    }
})


var list = ["a1_0x308a",]
traverse(ast, {
    VariableDeclarator(path) {
        var {node} = path
        if (types.isIdentifier(node.init) && types.isIdentifier(node.id) && list.includes(node.init.name)) {
            var name = node.id.name
            list.push(name)
            var binding = path.scope.getBinding(name)
            if (binding && binding.constant) {
                binding.referencePaths.forEach(refpath => {
                    // 关键：必须确保引用点是一个函数调用
                    if (types.isCallExpression(refpath.parentPath.node) &&
                        refpath.parentPath.node.callee === refpath.node) {

                        const args = refpath.parentPath.node.arguments;
                        if (args.length > 0 && types.isNumericLiteral(args[0])) {
                            const value = args[0].value;
                            const res = a1_0x308a(value); // 执行真正的解密
                            refpath.parentPath.replaceWith(types.stringLiteral(res));
                        }
                    }
                });
            }
            path.remove()
        }
    }
})


traverse(ast, {
    VariableDeclarator(path) {
        var {node, scope} = path
        if (types.isIdentifier(node.id) && (types.isNumericLiteral(node.init) || types.isStringLiteral(node.init))) {
            var name = node.id.name
            var value = node.init.value
            var binding = scope.getBinding(name)
            if (binding && binding.constant) {
                binding.referencePaths.forEach(refpath => {
                    refpath.replaceWith(types.valueToNode(value))
                })
                path.remove()
            }
        }
    }
})


traverse(ast, {
    VariableDeclarator(path) {
        var {node, scope} = path
        if (node.init === null && types.isIdentifier(node.id)) {
            var name = node.id.name
            var binding = scope.getBinding(name)
            if (binding && binding.constantViolations.length === 1) {
                var refp = binding.constantViolations[0]
                if (types.isNumericLiteral(refp.node.right) || (types.isUnaryExpression(refp.node.right) && types.isNumericLiteral(refp.node.right.argument))) {
                    var value = refp.node.right.value || -refp.node.right.argument.value
                    refp.replaceWith(types.numericLiteral(value))
                    binding.referencePaths.forEach(ref => {
                        ref.replaceWith(types.numericLiteral(value))
                    })
                    path.remove()
                }
            }
        }
    }
})


func_list = []
func_body_list = []
executions = [];
traverse(ast, {
    FunctionDeclaration(path) {
        var {node} = path
        if (types.isBlockStatement(node.body) && node.body.body.length === 1 &&
            types.isReturnStatement(node.body.body[0]) && types.isCallExpression(node.body.body[0].argument)) {
            var name = node.id.name
            func_list.push(name)
            func_body_list.push(path.toString())
        }
    }
})

traverse(ast, {
    FunctionDeclaration(path) {
        var {node} = path
        if (types.isBlockStatement(node.body) && node.body.body.length === 2 &&
            types.isReturnStatement(node.body.body[1]) && node.body.body[1].argument.expressions &&
            node.id.name === node.body.body[1].argument.expressions[0].left.name) {
            var name = node.id.name
            func_list.push(name)
            func_body_list.push(path.toString())
        }
    }
})

traverse(ast, {
    FunctionDeclaration(path) {
        var {node} = path
        if (types.isBlockStatement(node.body) && node.body.body.length === 2 &&
            node.body.body[0].declarations &&
            types.isArrayExpression(node.body.body[0].declarations[0].init)) {
            func_body_list.push(path.toString())
        }
    }
})

traverse(ast, {
    UnaryExpression(path) {
        var {node} = path
        if (types.isCallExpression(node.argument) && types.isFunctionExpression(node.argument.callee) &&
            node.argument.arguments.every(res => types.isIdentifier(res)) && node.argument.arguments.length > 0) {
            executions.push(path.toString())
        }
    }
})
const fullCode = func_body_list.join(';\n') + ';\n' + executions.join(';\n');
eval(fullCode)

for (let i = 0; i < 5; i++) {
    var str_temp = {}
    traverse(ast, {
        ObjectProperty(path) {
            var {node} = path
            if (types.isStringLiteral(node.key) && (types.isStringLiteral(node.value) || types.isNumericLiteral(node.value)) &&
                types.isObjectExpression(path.parentPath.node) &&
                types.isVariableDeclarator(path.parentPath.parentPath.node)) {
                var name = path.parentPath.parentPath.node.id.name
                var key = node.key.value
                var value = node.value.value
                if (!str_temp[name]) {
                    str_temp[name] = {}
                }
                str_temp[name][key] = value
            }
        }
    })
    Object.assign(global, str_temp);
    traverse(ast, {
        MemberExpression: {
            exit(path) {
                {
                    var {node} = path
                    var name = node.object.name
                    const key = types.isIdentifier(node.property) ? node.property.name : node.property.value;
                    if (name && key && str_temp[name] && str_temp[name][key]) {
                        var res = str_temp[name][key]
                        path.replaceWith(types.valueToNode(res))
                    }
                }
            }
        }
    })

    var binary_list = {}
    traverse(ast, {
        ObjectProperty(path) {
            var {node} = path
            if (types.isStringLiteral(node.key) && types.isFunctionExpression(node.value) && types.isObjectExpression(path.parentPath.node) &&
                types.isVariableDeclarator(path.parentPath.parentPath.node) && types.isBlockStatement(node.value.body) && node.value.body.body.length === 1 &&
                types.isReturnStatement(node.value.body.body[0]) &&
                (types.isBinaryExpression(node.value.body.body[0].argument) || types.isLogicalExpression(node.value.body.body[0].argument))) {
                var name = path.parentPath.parentPath.node.id.name
                var key = node.key.value
                var ope = node.value.body.body[0].argument.operator
                if (!binary_list[name]) {
                    binary_list[name] = {}
                }
                binary_list[name][key] = ope
            }
        }
    })
    traverse(ast, {
        CallExpression: {
            exit(path) {
                var {node} = path
                if (types.isMemberExpression(node.callee)) {
                    var name = node.callee.object.name
                    var key = node.callee.property.value
                    var arguments = node.arguments
                    if (name && key && binary_list[name] && binary_list[name][key] && arguments.length === 2) {
                        var ope = binary_list[name][key]
                        if (["&&", "||", "??"].includes(ope)) {
                            path.replaceWith(types.logicalExpression(ope, arguments[0], arguments[1]))
                        } else {
                            path.replaceWith(types.binaryExpression(ope, arguments[0], arguments[1]))
                        }
                    }
                }
            }
        }
    })

    var func_temp = {}
    traverse(ast, {
        ObjectProperty(path) {
            var {node} = path
            if (types.isStringLiteral(node.key) && types.isFunctionExpression(node.value) && types.isObjectExpression(path.parentPath.node) &&
                types.isVariableDeclarator(path.parentPath.parentPath.node) && types.isBlockStatement(node.value.body) && node.value.body.body.length === 1 &&
                types.isReturnStatement(node.value.body.body[0]) && types.isCallExpression(node.value.body.body[0].argument) &&
                node.value.params[0].name === node.value.body.body[0].argument.callee.name) {
                var name = path.parentPath.parentPath.node.id.name
                var key = node.key.value
                if (!func_temp[name]) {
                    func_temp[name] = {}
                }
                func_temp[name][key] = "call"
            }
        }
    })
    traverse(ast, {
        CallExpression: {
            exit(path) {
                var {node} = path
                if (types.isMemberExpression(node.callee)) {
                    var name = node.callee.object.name
                    var key = node.callee.property.value
                    var id = node.arguments[0]
                    var arguments = node.arguments.slice(1)
                    if (name && key && func_temp[name] && func_temp[name][key]) {
                        path.replaceWith(types.callExpression(id, arguments))
                    }
                }
            }
        }
    })

    traverse(ast, {
        CallExpression: {
            exit(path) {
                var {node} = path
                if (node.arguments.every(res => !types.isIdentifier(res)) && func_list.includes(node.callee.name)) {
                    try {
                        res = eval(path.toString())
                        path.replaceWith(types.stringLiteral(res))
                    } catch (e) {
                    }
                }
            }
        }
    })

    traverse(ast, {
        SequenceExpression(path) {
            var {node} = path
            var res = node.expressions.pop()
            if (node.expressions.every(ref => (types.isNumericLiteral(ref) || types.isUnaryExpression(ref)))) {
                path.replaceWith(res)
            }
        }
    })

    traverse(ast, {
        ObjectProperty(path) {
            var {node} = path
            if (types.isBinaryExpression(node.value)) {
                try {
                    var res = eval(path.get("value").toString())
                    path.get("value").replaceWith(types.stringLiteral(res))
                } catch (e) {
                    // console.log("====")
                }
            }
        }
    })
    ast = parse.parse(generator(ast).code)
}

traverse(ast, {
    IfStatement: {
        exit(path) {
            const {node} = path;
            const testPath = path.get("test");

            // confident 表示是否为确定的静态值，value 为计算结果
            const {confident, value} = testPath.evaluate();

            if (confident) {
                const {consequent, alternate} = node;

                if (value) {
                    // 如果条件为真，保留 consequent（if 分支）
                    if (consequent) {
                        // 如果 consequent 是 BlockStatement，为了不破坏语法，建议直接替换
                        // Babel 会自动处理单行语句与块语句的转换
                        path.replaceWith(consequent);
                    } else {
                        // if(true) {} 这种情况直接删除
                        path.remove();
                    }
                } else {
                    // 如果条件为假，保留 alternate（else 分支）
                    if (alternate) {
                        path.replaceWith(alternate);
                    } else {
                        // 没有 else 分支，直接删除整个 If 语句
                        path.remove();
                    }
                }
            }
        }
    }
});

traverse(ast, {
    BinaryExpression: {
        exit(path) {
            // 1. 使用 Babel 内置的 evaluate 方法
            // 它比 eval 更安全，且能自动处理十六进制、字符串拼接等
            const {confident, value} = path.evaluate();

            // 2. 如果能够计算出确定的静态结果
            if (confident) {
                // 3. 根据结果类型生成对应的字面量节点
                if (typeof value === "string") {
                    path.replaceWith(types.stringLiteral(value));
                } else if (typeof value === "number") {
                    path.replaceWith(types.numericLiteral(value));
                } else if (typeof value === "boolean") {
                    path.replaceWith(types.booleanLiteral(value));
                } else if (value === null) {
                    path.replaceWith(types.nullLiteral());
                }
            }
        }
    }
});

for (let i = 0; i < 2; i++) {
    traverse(ast, {
        VariableDeclarator(path) {
            var {node} = path
            if (types.isObjectExpression(node.init)) {
                var name = node.id.name
                var binding = path.scope.getBinding(name)
                if (binding && binding.constant) {
                    binding.referencePaths.forEach(res => {
                        if (types.isMemberExpression(res.parentPath.node) && types.isAssignmentExpression(res.parentPath.parentPath.node)) {
                            var key = res.parentPath.node.property
                            var value = res.parentPath.parentPath.node.right
                            node.init.properties.push(types.objectProperty(key, value))
                            res.parentPath.parentPath.remove()
                        }
                    })
                }
            }
        }
    })
    ast = parse.parse(generator(ast).code)
}

ast = parse.parse(generator(ast).code)
traverse(ast, {
    VariableDeclarator(path) {
        var {node, scope} = path
        if (types.isIdentifier(node.id) && types.isIdentifier(node.init)) {
            var binding1 = scope.getBinding(node.init.name)
            if (binding1 && types.isVariableDeclarator(binding1.path.node) && types.isObjectExpression(binding1.path.node.init)) {
                var name = node.id.name
                var binding = scope.getBinding(name)
                if (binding && binding.constant) {
                    binding.referencePaths.forEach(res => {
                        if (types.isMemberExpression(res.parentPath.node)) {
                            res.replaceWith(types.identifier(node.init.name))
                        }
                    })
                }
            }
        }
    }
})


for (let i = 0; i < 3; i++) {
    var str_temp = {}
    traverse(ast, {
        ObjectProperty(path) {
            var {node} = path
            if (types.isStringLiteral(node.key) && (types.isStringLiteral(node.value) || types.isNumericLiteral(node.value) || types.isUnaryExpression(node.value)) &&
                types.isObjectExpression(path.parentPath.node) &&
                types.isVariableDeclarator(path.parentPath.parentPath.node)) {
                var name = path.parentPath.parentPath.node.id.name
                var key = node.key.value
                var value = node.value.value || eval(path.get("value").toString())
                if (!str_temp[name]) {
                    str_temp[name] = {}
                }
                str_temp[name][key] = value
            }
        }
    })

    Object.assign(global, str_temp);
    traverse(ast, {
        MemberExpression(path) {
            var {node} = path
            var name = node.object.name
            const key = types.isIdentifier(node.property) ? node.property.name : node.property.value;
            if (name && key && str_temp[name] && str_temp[name][key]) {
                var res = str_temp[name][key]
                try {
                    path.replaceWith(types.valueToNode(res))
                } catch (e) {
                }
            }
        }
    })

    var binary_list = {}
    traverse(ast, {
        ObjectProperty(path) {
            var {node} = path
            if (types.isStringLiteral(node.key) && types.isFunctionExpression(node.value) && types.isObjectExpression(path.parentPath.node) &&
                types.isVariableDeclarator(path.parentPath.parentPath.node) && types.isBlockStatement(node.value.body) && node.value.body.body.length === 1 &&
                types.isReturnStatement(node.value.body.body[0]) &&
                (types.isBinaryExpression(node.value.body.body[0].argument) || types.isLogicalExpression(node.value.body.body[0].argument))) {
                var name = path.parentPath.parentPath.node.id.name
                var key = node.key.value
                var ope = node.value.body.body[0].argument.operator
                if (!binary_list[name]) {
                    binary_list[name] = {}
                }
                binary_list[name][key] = ope
            }
        }
    })
    traverse(ast, {
        CallExpression(path) {
            var {node} = path
            if (types.isMemberExpression(node.callee)) {
                var name = node.callee.object.name
                var key = node.callee.property.value
                var arguments = node.arguments
                if (name && key && binary_list[name] && binary_list[name][key] && arguments.length === 2) {
                    var ope = binary_list[name][key]
                    if (["&&", "||", "??"].includes(ope)) {
                        path.replaceWith(types.logicalExpression(ope, arguments[0], arguments[1]))
                    } else {
                        path.replaceWith(types.binaryExpression(ope, arguments[0], arguments[1]))
                    }
                }
            }
        }
    })

    var func_temp = {}
    traverse(ast, {
        ObjectProperty(path) {
            var {node} = path
            if (types.isStringLiteral(node.key) && types.isFunctionExpression(node.value) && types.isObjectExpression(path.parentPath.node) &&
                types.isVariableDeclarator(path.parentPath.parentPath.node) && types.isBlockStatement(node.value.body) && node.value.body.body.length === 1 &&
                types.isReturnStatement(node.value.body.body[0]) && types.isCallExpression(node.value.body.body[0].argument) &&
                node.value.params[0].name === node.value.body.body[0].argument.callee.name) {
                var name = path.parentPath.parentPath.node.id.name
                var key = node.key.value
                if (!func_temp[name]) {
                    func_temp[name] = {}
                }
                func_temp[name][key] = "call"
            }
        }
    })
    traverse(ast, {
        CallExpression(path) {
            var {node} = path
            if (types.isMemberExpression(node.callee)) {
                var name = node.callee.object.name
                var key = node.callee.property.value
                var id = node.arguments[0]
                var arguments = node.arguments.slice(1)
                if (name && key && func_temp[name] && func_temp[name][key]) {
                    path.replaceWith(types.callExpression(id, arguments))
                }
            }
        }
    })

    traverse(ast, {
        CallExpression(path) {
            var {node} = path
            if (node.arguments.every(res => !types.isIdentifier(res)) && func_list.includes(node.callee.name)) {
                try {
                    res = eval(path.toString())
                    path.replaceWith(types.stringLiteral(res))
                } catch (e) {
                }
            }
        }
    })

    traverse(ast, {
        SequenceExpression(path) {
            var {node} = path
            var res = node.expressions.pop()
            if (node.expressions.every(ref => (types.isNumericLiteral(ref) || types.isUnaryExpression(ref)))) {
                path.replaceWith(res)
            }
        }
    })

    traverse(ast, {
        ObjectProperty(path) {
            var {node} = path
            if (types.isBinaryExpression(node.value)) {
                try {
                    var res = eval(path.get("value").toString())
                    path.get("value").replaceWith(types.stringLiteral(res))
                } catch (e) {
                    // console.log("====")
                }
            }
        }
    })

    ast = parse.parse(generator(ast).code)
}

traverse(ast, {
    IfStatement(path) {
        const {node} = path;
        const testPath = path.get("test");

        const {confident, value} = testPath.evaluate();

        if (confident) {
            const {consequent, alternate} = node;

            if (value) {
                // 如果条件为真，保留 consequent（if 分支）
                if (consequent) {
                    // 如果 consequent 是 BlockStatement，为了不破坏语法，建议直接替换
                    // Babel 会自动处理单行语句与块语句的转换
                    path.replaceWith(consequent);
                } else {
                    // if(true) {} 这种情况直接删除
                    path.remove();
                }
            } else {
                // 如果条件为假，保留 alternate（else 分支）
                if (alternate) {
                    path.replaceWith(alternate);
                } else {
                    // 没有 else 分支，直接删除整个 If 语句
                    path.remove();
                }
            }
        }
    }
});


let changed;
do {
    changed = false;
    traverse(ast, {
        "VariableDeclarator|FunctionDeclaration": {
            exit(path) {
                const {node, scope} = path;
                const id = node.id;
                if (!id || !types.isIdentifier(id)) return;

                const binding = scope.getBinding(id.name);

                if (binding && binding.constant && binding.referencePaths.length === 0) {
                    // 检查是否是解密函数等重要函数（可选）
                    // if (isImportanFunction(id.name)) return;

                    // console.log(`[DCE] 移除: ${id.name}`);
                    path.remove();
                    changed = true; // 标记发生了变化
                    // 注意：这里删掉了 scope.crawl()
                }
            }
        }
    });
    // 每次遍历完后，手动更新一次作用域（如果需要）
    ast = parse.parse(generator(ast).code);
} while (changed);

traverse(ast, {
    VariableDeclarator(path) {
        var {node, scope} = path
        if (types.isIdentifier(node.id) && types.isIdentifier(node.init)) {
            var name = node.init.name
            var orgname = node.id.name
            var binding = scope.getBinding(name)
            if (binding && binding.constant) {
                if (types.isObjectExpression(binding.path.node)) {
                    scope.rename(orgname, name);
                }
            }
        }
    }
})

let change;
do {
    change = false;
    traverse(ast, {
        "VariableDeclarator|FunctionDeclaration"(path) {
            const {node, scope} = path;
            const id = node.id;
            if (!id || !types.isIdentifier(id)) return;

            const binding = scope.getBinding(id.name);

            if (binding && binding.constant && binding.referencePaths.length === 0) {
                // 检查是否是解密函数等重要函数（可选;

                // console.log(`[DCE] 移除: ${id.name}`);
                path.remove();
                change = true; // 标记发生了变化
                // 注意：这里删掉了 scope.crawl()
            }
        }
    });
    // 每次遍历完后，手动更新一次作用域（如果需要）
    ast = parse.parse(generator(ast).code);
} while (change);

let code = generator(ast, {
    compact: false, // 是否压缩
    comments: false, // 是否保留注释
    jsescOptions: {
        minimal: true // 是否使用最小化表示
    }
}).code
fs.writeFile("./decode.js", code, (err) => {
})