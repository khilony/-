const fs = require("fs")
const path = require("path")
const parse = require("@babel/parser")
const traverse = require("@babel/traverse").default
const types = require("@babel/types")
const {scope} = require("@babel/traverse/lib/cache");
const generator = require("@babel/generator").default

const js_code = fs.readFileSync(path.join(__dirname, "encode.js"), {encoding: "utf-8"})
let ast = parse.parse(js_code)

function a092750F(_$b, _$F) {
    var _$Q = a092750b();
    return a092750F = function (_$U, _$j) {
        _$U = _$U - (-0x3 * -0x6e1 + -0x243a + 0x1 * 0x10d5);
        var _$r = _$Q[_$U];
        if (a092750F.sFnleK === undefined) {
            var _$x = function (_$L) {
                var _$W = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+/=';
                var _$V = '',
                    _$H = '';
                for (var _$u = 0x5c * 0x2d + -0xe34 + -0x3f * 0x8, _$M, _$c, _$O = 0x4 * 0x606 + 0x1 * -0x1fd3 + -0x1 * -0x7bb; _$c = _$L.charAt(_$O++); ~_$c && (_$M = _$u % (0x1 * -0xcaf + 0x1 * -0xe4d + -0x36 * -0x80) ? _$M * (-0x168 + 0x7e9 * -0x3 + 0x1963) + _$c : _$c, _$u++ % (0x1 * 0x182b + -0x1b22 * 0x1 + 0x2fb)) ? _$V += String.fromCharCode(0x147 * 0x7 + -0x18da + 0x10e8 & _$M >> (-(-0x16c5 + -0x13 * 0x1a9 + 0x22 * 0x199) * _$u & -0x2b6 * -0x3 + -0x25ba + 0x1d9e * 0x1)) : 0x1 * 0x1da2 + 0x2 * 0x12f4 + -0x438a) {
                    _$c = _$W.indexOf(_$c);
                }
                for (var _$i = -0xbde + -0x12db + 0x1eb9, _$E = _$V.length; _$i < _$E; _$i++) {
                    _$H += '%' + ('00' + _$V.charCodeAt(_$i).toString(0xbb1 * 0x2 + -0xafa + -0xc58)).slice(-(0x5 * -0x259 + -0x254 * -0x4 + 0x26f));
                }
                return decodeURIComponent(_$H);
            };
            a092750F.ZRuobe = _$x, _$b = arguments, a092750F.sFnleK = !![];
        }
        var _$X = _$Q[-0x16ee + -0x1e1f + 0x1f7 * 0x1b].substring(-0x129b + -0x55b + -0xbfb * -0x2, -0x1a * 0x127 + 0x1 * -0xbe1 + 0xdf3 * 0x3),
            _$T = _$U + _$X,
            _$D = _$b[_$T];
        return !_$D ? (_$r = a092750F.ZRuobe(_$r), _$b[_$T] = _$r) : _$r = _$D, _$r;
    }, a092750F(_$b, _$F);
};

function a092750b() {
    var NQ = ['B3DUs2v5CW', 'lY4V', 'BM9KztPPBNrLCM5HBc8', 'DZi0', 'Bg9HzgvYlNv0AwXZi2XVywrsywnty3jPChrpBMnL', 'sw52ywXPzcb0Aw1LihzHBhvL', 'uMvNrxHW', 'C3rHDgu', 'x19Yzxf1zxn0qwXNB3jPDgHTihn0yxj0lG', 'Dg9tDhjPBMC', 'rvHux3rLEhr1CMvFzMLSDgvYx2fUAxnVDhjVCgLJ', 'DZe3', 'y29Uy2f0', 'Ahr0Chm6lY9NAxrODwiUy29Tl3PSB2LYB2nRl2nVCMuTANm', 'ANnVBG', 'qxjYyxK', 'zNvUy3rPB250B1n0CMLUzYGPE1TUyxrPDMvJB2rLxx0', 'DgHYB3C', 'zMLSDgvY', 'Bwf0y2HLCG', 'C29YDa', 'uvbptK1ms0PjseDgrurdqKeTxZK4nZy1ndmYmtb6ExH3DNv0C3jXCg9UBwXRAMLOz2zLzgnIyvPzwfDwvvrtuG', 'v1fFzhKXx3zR', 'D2vIz2XgCa', 'C2HHBq', 'AxnqCM90B3r5CgvpzG', 'CgfYC2vYzxjYB3i', 'ExL5Eu1nzgq', 'D2vIzhjPDMvY', 't2jQzwn0igfSCMvHzhKGAw5PDgLHBgL6zwq', 'suvFufjpve8', 'BM9Uzq', 'ChrFCgLU', 'w251BgXD', 'xsLB', 'x19Yzxf1zxn0rgvWCYbMCM9TignHy2HLlcbLBMqU', 'w29IAMvJDcbpyMPLy3rD', 'Bg9HzgvK', 'rgf0zq', 'zNvUy3rPB25xAw5KB3COkxTBBMf0AxzLy29Kzv19', 'CxvLDwvnAwnYB3rHC2S', 'tNvSBa', 'yNuX', 'q29UDgvUDc1uExbL', 'CMvWBgfJzufSBa', 'C3LTyM9SlxrVlxn0CMLUzY1YzwDPC3rYEq', 'DZiW', 'C3LTyM9SCW', 'rxjYB3i', 'A2v5CW', 'kf58icK', 'tM/PQPC', 'vgHLig1LDgHVzcbKB2vZBID0igfJy2vWDcbYzwD1BgfYigv4ChjLC3nPB25Z', 'x19Yzxf1zxn0rgvWCYbLBMqU', 'BwvZC2fNzq', 'AMf2yq', 'tu9Ax0vyvf90zxH0DxjLx2zPBhrLCL9HBMLZB3rYB3bPyW', 'lcbFBg9HzgvKx2nHy2HLCZO', 'yxr0CLzLCNrLEa', 'ExL5Es1nts1Kza', 'CMDIysGWlcaWlcaYmdaSidaUnsK', 'u3LTyM9SigLZig5VDcbHignVBNn0CNvJDg9Y', 'Bwv0ywrHDge', 'BgvUz3rO', 'iLX1zgyWnLX1zdGZnci', 'u3rYAw5N', 'Aw9U', 'v1fFz2f0AgvYx2n2mq', 'zw52q29SBgvJDa', 'DZeY', 'Dw5Zy29WywjSzxm', 'CMvXDwvZDcb0B2TLBIbMywLSzwqGA2v5oG', 'CxvLCNLtzwXLy3rVCG', 'Bg9JywXFA2v5xZm', 'Dw5RBM93BIbLCNjVCG', 'DZe1', 'CMvXDwvZDcbWyxjHBxmGzxjYB3iU', 'CMv2zxjZzq', 'x19TywTLu2LNBIWGCMvZDwX0oG', 'x19JB2XSzwn0igvUDKnVBgXLy3q9', 'Aw5PDa', 'yxbWBgLJyxrPB24VANnVBG', 'mtGZodC0nwrsvKfmAq', 'zw51BwvYywjSzq', 'igLZig5VDcbPDgvYywjSzq', 'qxn5BMnhzw5LCMf0B3jgDw5JDgLVBG', 'yNuZ', 'z2v0t3DUuhjVCgvYDhLoyw1LCW', 'x19Yzxf1zxn0rgvWCYbYzxf1zxn0ihrVA2vUigzHAwXLzcWGzxjYB3i6ia', 'D3v2oG', 'lcbLpq', 'iZfHm2jJmq', 'lcbZAwDUzwrtDhi6', 'ywXWAgfIzxrPyW', 'q2HYB21L', 'C3rYAw5NAwz5igrLDgvJDgLVBG', 'x19Nzw5tAwDUlcbWyxjHBxntDhi6', 'zxH0zw5K', 'CNfWB25TBgTQAwHNzMvKy2jHwLLyv1zvvfnsuvbptK1ms0PjseDgrurdqKeTxZK4nZy1ndmYmtb6ExH3DNv0CW', 'q2fUBM90ihnLDcbYzwfKig9UBhKGlMXLBMD0Aa', 'AgfZt3DUuhjVCgvYDhK', 'tM90igvUB3vNAcbHCMD1BwvUDhm', 'v0vcr0XFzgvIDwDFCMvUzgvYzxjFAw5MBW', 'twfSzM9YBwvKifvurI04igrHDge', 'lgv4ChjLC3m9', 'Bg9JywXFA2v5xW', 'x19Nzw5tAwDUrgvMyxvSDcWGCgfYyw1Zu3rYoG', 'Dg9mB2nHBgvtDhjPBMC', 'Dg9tDhjPBMDuywC', 'C3rYAw5NlxrVlxn5BwjVBc1YzwDPC3rYEq', 'r2vUzxjHDg9YrNvUy3rPB24', 'zw50CMLLCW', 'ChaX', 'qMfKifbYB21PC2uGy29UC3rYDwn0B3i', 'mhWZFdr8nxWYFde', 'x19JB3jLlwPZx3nOyxjLzf9F', 'DZiZ', 'C2LNBIbLBgfWC2vKihrPBwuH', 'B2jQzwn0', 'y29UC3rYDwn0B3i', 'qxjYyxKGsxrLCMf0B3i', 'CMvQzwn0Aw9UsgfUzgXLza', 'Dw5JDa', 'C2v0', 'mdm4ns0WnY0YnvqWnZOWnJOZos45otLA', 'D2L0Ag91DfnLDhrLCG', 'D3vYoG', 'igLZig5VDcbHBIbVyMPLy3q', 'C3bSAxq', 'DxjS', 'ue9tva', 'w14/xsO', 'xsSK', 'yxbWBgLJyxrPB24VEc13D3CTzM9YBs11CMXLBMnVzgvK', 'CgfYyw1ZigLZigvTChr5igfMDgvYigv4y2X1zgLUzYaIDw5ZywzLiIbWyxjHBxm', 'AwzYyw1L', 'u3LTyM9Ska', 'zg9JDw1LBNrfBgvTzw50', 'C2nYAxb0', 'DZiY', 'ChDKDf9Pza', 'Aw5JBhvKzxm', 'Dw5PzM9YBu9MzNnLDa', 't2jQzwn0', 'CgfYyw1ZigLZig5VDcbHihbSywLUig9IAMvJDa', 'WQKGmJaXnc0Ymdi0ierLBMLZifb1C2HRyxjLDIaOEMXVAxjVy2SUCNuP', 'x19Yzxf1zxn0qwXNB3jPDgHTt25JzsbRzxK6', 'lgTLEt0', 'DgHLBG', 'mhGXnG', 'ns4Z', 'EwvZ', 'lcbJAgvJAYbZDg9YywDLigzWoG', 'tw96AwXSys81lJaGxcGOlIO/kvWP', 'DgvZDcbLCNi', 'sw5JB3jYzwn0igLUDM9JyxrPB24', 'yNuY', 'ihrVA2vUoG', 'r0vu', 'AgvHza', 'x3n0zq', 'y2f1C2u', 'CgHHBNrVBwPZ', 'v1fFzhKXx3rRx2fSz28', 'ChvWCgv0zwvY', 'C3bLy2LLCW', 'DZe4', 'sw5JB21WyxrPyMXLihjLy2vPDMvYlca', 'qwnJzxb0', 'nhHlB3zHwq', 'CMv0DxjUia', 'lcbYzxrYEsbUzxH0ihrPBwuU', 'D3jPDgfIBgu', 'x3n0AW', 'y2rJx2fKB1fWB2fZBMzHnZzWzMnAtg1JzMXFuhjVBwLZzq', 'AdvFzMLSzv92ns4ZlJi', 'z2v0vg9Rzw5F', 'y2nU', 'C3rYAw5N', 'uhjVBwLZzs1JAgfPBIbJEwnSzq', 'AhrTBgzPBgu', 'DMfSDwvZ', 'igLZig5VDcbHigz1BMn0Aw9U', 'iLX1zgvHzci', 'uhjVBwLZzsbJyw4NDcbIzsbYzxnVBhzLzcbPDhnLBgy', 'CMvQzwn0zwq', 'y3jLyxrLigLUC3rHBMnLihDPDgGGyxbWswq9', 'y29UzMLNDxjHyMXL', 'uMvMBgvJDa', 'lcbZDg9YywDLrNa6', 'CMfUzg9T', 'q2fUBM90igrLBgv0zsbWCM9Wzxj0Esa', 'BMv4Da', 'ChvYzq', 'AxndB25JyxrtChjLywrHyMXL', 'qebPDgvYyxrVCG', 'tNvTyMvY', 'ExL5Eu1nzgrOAg1TC3ntu1m', 'Ahr0Chm6lY9ZDg9YywDLlJm2mgj1EwLTzY5JB20VD2vIy29UDgfPBMvYl21HAw4VANmTC2vJDxjPDhKTDJmTCMfJlMPZp3y9', 'C3bSAwnL', 'u3LTyM9S', 'B2jZzxj2ywjSzq', 'DZiX', 'ieL0zxjHDg9Y', 'q2fUj3qGy2fSBcbTzxrOB2qGB24G', 'CgLU', 'Dg9Rzw4GAxmGzw1WDhK', 'zgvMyxvSDa', 'vw5Oyw5KBgvKihbYB21PC2uGCMvQzwn0Aw9U', 'Dw5Oyw5KBgvKCMvQzwn0Aw9U', 'cqOlda0GWQdHMOdIGidIGihIGilIGipIGitIGixIGiBIGiFIGiJIGiNIGiRIGk/IGz/JGidIGkJIGkNVU78', 'jxrLC3rdywzLrhjPDMvYjq', 'qwDNCMvNyxrLrxjYB3i', 'BMfTzq', 'Dg9qCMLTAxrPDMu', 'x19Nzw5ezwzHDwX0s2v5igLUChv0pq', 'x19Yzxf1zxn0rgvWCYWGx19WyxjZzufSz29YAxrOBsbYzxn1Bhq6', 'mZG3ntK4AujZr0rH', 'jgnKy19HC2rQzMXHC3v0B3bMAhzJwKXTy2zSxW', 'rxzLBNq', 'BwfPBI5ZAwDUi19FCMvXDwvZDerLChm', 'ig9Mia', 'sKrZDf9IzwHHDMLVCL9MBgfN', 'BwfW', 'BM9YBwfS', 'Dg9ju09tDhjPBMC', 'DZe2', 'odmWnJqYngfzALPtDW', 'yxr0CMLIDxrLihzLyZiGyxr0CLzLCNrLEdT2yxj5Aw5NihzLyZiGDMfYEwLUvgv4q29VCMrPBMf0ztT1BMLMB3jTihzLyZiGDw5PzM9YBu9MzNnLDdT2B2LKig1HAw4OkxT2yxj5Aw5uzxHdB29YzgLUyxrLpwf0Dhjwzxj0zxGRDw5PzM9YBu9MzNnLDdTNBf9qB3nPDgLVBJ12zwm0kgf0Dhjwzxj0zxGSmcWXktT9', 'yxn5BMnjDgvYyxrVCG', 'Dgv4Dc9QyxzHC2nYAxb0', 'nda2mteWs1b5zKjS', 'q2fUj3qGy29UDMvYDcbVyMPLy3qGDg8GChjPBwL0AxzLihzHBhvL', 'x19LC01VzhvSzq', 'kd86psHBxJTDkIKPpYG7FcqP', 'CMvK', 'v2LUzg93', 'Bg9Hza', 'z2vUzxjHDguGA2v5igzHAwXLza', 'AxnxzwXSs25VD25tEw1IB2W', 'jgnOCM9Tzv9HC3LUy1nJCMLWDeLUzM8', 'u3rYAw5NieL0zxjHDg9Y', 'B25YzwfKExn0yxrLy2HHBMDL', 'AgLKzgvU', 'lcb0B2TLBJO', 'w29IAMvJDcb6xq', 'v3jVBMCGBNvTyMvYig9MihjLCgv0AxrPB25Z', 'ugHHBNrVBuPt', 'qxjNDw1LBNrZ', 'mdeYmZq1nJC4owfIy2rLzMDOAwPRBg1UB3bXCNn0Dxz3EhL6qujdrevgr0Hjvfvwv1HzwL8T', 'D2vI', 'mc4XlJC', 'CgfYyw1ZigLZigvTChr5', 'D2vIz2W', 'lcbMCdO', 'lcbHBgDVoG', 'reDcruziqunjsKS', 'ChjVDg90ExbL', 'C3vJy2vZCW', 'zxHWzxjPBwvUDgfSlxDLyMDS', 'utffz0e1', 'CgfYyw1ZignVBNrHAw5ZihjLC2vYDMvKihbHCMfTig5HBwuU', 'C3LTyM9S', 'CMr2nNm', 'uhjVBwLZzq', 'w3nPz25Dia', 'DgLTzw91Da', 'u3LTyM9SlG', 'AgfZsw5ZDgfUy2u', 'qwnJzxnZB3jZig5VDcbZDxbWB3j0zwq', 'Bwf0y2HbBgW', 'Ahr0Chm6lY9NAxrODwiUy29Tl3PSB2LYB2nRl2nVCMuTANmVyMXVyI92mY4ZnI4Xl0Xjq0vou0u', 'BgfZDeLUzgv4t2y', 'ufiGzMXHy2TZihf1AxOGz3LToIbuvIbesIbIB3GGD2HLBJ8G4PIG', 'yxn5BMneAxnWB3nL', 'y29TCgXLDgu', 'zxH0zw5ZAw9UCZO', 'x19WCM90B19F', 'nNW3Fdf8oxWXmhWYFdv8nhWWFdH8mW', 'x19Yzxf1zxn0qwXNB3jPDgHTihjLCxvLC3qGC3vJy2vZCYeSignOzwnRig1LBw9YEsbMCdO', 'yNu0', 'mdaW', 'BM9Kzq', 'iZqYztfHmG', 'zgf0ys5Yzxn1BhqGzM9YBwf0igvYCM9YlG', 'AxrLCMf0B3i', 'DxnLig5VCM1HBfrVA2vU', 'ChjVy2vZCW', 'x19Yzxf1zxn0qwXNB3jPDgHTigvUDKnVBgXLy3q9', 'mc4XlJK', 'CMvWBgfJzq', 'BNvTyMvY', 'ENHJyxnK', 'y2rJx2fKB1fWB2fZBMzHnZzWzMnAtg1JzMXFqxjYyxK', 'Ahr0Chm6lY9Jywn0DxmUAMqUy29Tl3jLCxvLC3rFywXNBW', 'ChjLy2LZAw9Uig1LzgL1BxaGzMXVyxq7DMfYEwLUzYb2zwmYihzHCNLPBLrLEenVB3jKAw5HDgu7DM9PzcbTywLUkcKGE2DSx0zYywDdB2XVCJ12zwm0khzHCNLPBLrLEenVB3jKAw5HDguSmcWXktT9', 'x19Yzxf1zxn0rgvWCYb1C2uGzNaSigzWoG', 'w29IAMvJDcbbCNjHEv0', 'zg9JDw1LBNqUrJ1pyMPLy3q', 'z2v0q29TChv0zwrtDhLSzq', 'zwTSowKXDwn0nG', 'twf4Aw11BsbHBgXVD2vKigLUzgv4igv4y2vLzgvK', 'sgvHzgXLC3ndAhjVBwu', 'DZi1', 'CMv0DxjU', 'DZe5', 'v1fFz2f0AgvYx3DNBde', 'C3rYAw5NAwz5', 'w25HDgL2zsbJB2rLxq', 'mtyZmJaWmenizLHJBW', 'zxjYB3jZ', 'mY4ZnI4X', 'DZeX', 'zMLSztO', 'AdvZDa', 'zg9JDw1LBNq', 'mtmYoduWmgD3DgTUrW', 'zgvZy3jPChrPB24', 'igfZigeGChjVDg90ExbL', 'BwfPBI5ZAwDUi19Fzgv0zwn0Aw5N', 'mtuUnhb4icDbCMLHBcC', 'AxnszwDPC3rLCMvKu3LTyM9S', 'C3rHy2S', 'CMvMzxjLCG', 'BKLK', 'Bwv0ywrHDgflzxK', 'D2vIz2XgCde', 'v0vcs0Lux0vyvf90zxH0DxjLx2zPBhrLCL9HBMLZB3rYB3bPyW', 'mtyYndq4seDxCgrs', 'C2nYB2XSsw50B1zPzxDjzK5LzwrLza', 'C2vHCMnO', 'DZeW', 'x19Yzxf1zxn0rgvWCYbZDgfYDc4', 'D2HPDgu', 'B3aTC3LTyM9SCW', 'Bwf0y2G', 'uhjVDg90ExbL', 'q2fUBM90ignVBNzLCNqGysbtEw1IB2WGDMfSDwuGDg8GysbZDhjPBMC', 'zgL2', 'C3vH', 'C3LTyM9SigrLDgvJDgLVBG', 'D2TZ', 'Cgf0DgvYBK1HDgnO', 'y2fUDMfZmq', 'DMfSDwu', 'yM9VBgvHBG', 'C2XPy2u', 'DZe0', 'igLZig5VDcbHihn5BwjVBa', 'nhWWFdn8mxWYFdu', 'DZeZ', 'w29IAMvJDca', 'CM91BMq', 'Dw5Oyw5KBgvKuMvQzwn0Aw9U', 'zNvSzMLSBgvK', 'tM8GB25LihbYB21PC2uGCMvZB2X2zwq', 'CMv0DxjUihrOAxm', 'kf58w14', 'zgLZCg9Zzq', 'yxbWAwq', 'y2fUDMfZ', 'nJbWEcaNtM90igeGCMvHBcbMB250jW', 'C29TzxrOAw5N', 'tMf0AxzLignYExb0BYbTB2r1BguGy291BgqGBM90igjLihvZzwqGDg8Gz2v0ihnLy3vYzsbYyw5KB20GBNvTyMvYlG', 'y2rJx2fKB1fWB2fZBMzHnZzWzMnAtg1JzMXFu3LTyM9S', 'ChjVCgvYDhLjC0vUDw1LCMfIBgu', 'DMfSDwvpzG', 'nhWXFdj8mhWZ', 'ota5zKnPB2Ph', 'CMvQzwn0Aw9UAgfUzgXLza', 'qxn5BMngDw5JDgLVBG', 'rNvUy3rPB24', 'z2v0', 'D2LUzg93', 'sLnptG', 'Aw5KzxHpzG', 'y29UC3rYDwn0', 'igLZig5VDcbHignVBNn0CNvJDg9Y', 'CMvXDwvZDcbLCNjVCIWG', 'jJuWyY4X', 'q2fUj3qGC2v0ia'];
    a092750b = function () {
        return NQ;
    };
    return a092750b();
};

function _4c4bm(s) {
    var o = '';
    for (var i = 0; i < s.length;) {
        var c = s.charCodeAt(i++);
        if (c > 63) o += String.fromCharCode(c ^ 47); else if (c == 35) o += s.charAt(i++); else o += String.fromCharCode(c);
    }
    return o;
};

var _1sxbm = ["enc", _4c4bm("z[FC#s"), _4c4bm("I]@Bx@]Kn]]NV"), _4c4bm("LNCC"), _4c4bm("_]@[@[V_J"), _4c4bm("_Z#sG"), _4c4bm("N__CV"), _4c4bm("[@x@]Kn]]NV"), _4c4bm("I@]BN["), _4c4bm("cL~Ld"), _4c4bm("lzC~|"), _4c4bm("_N]#sJ"), _4c4bm("pJkN[N"), _4c4bm("pKN[N"), _4c4bm("LNCC"), _4c4bm("pAkN[NmV[J#s"), _4c4bm("#sFHmV[J#s"), _4c4bm("LNCC"), _4c4bm("nuDCw"), _4c4bm("IC@@]"), _4c4bm("DdHj}"), _4c4bm("Cnab]"), _4c4bm("kM_kw"), _4c4bm("LGN]l@KJn["), _4c4bm("_Z#sG"), _4c4bm("LGN]n["), _4c4bm("`iBxW"), _4c4bm("E@FA"), "", _4c4bm("LNCC"), _4c4bm("#sZM#s[]"), _4c4bm("LNCC"), _4c4bm("p#sJkN[N1"), "enc", _4c4bm("z[FC#s"), _4c4bm("I]@Bx@]Kn]]NV"), _4c4bm("IladI"), _4c4bm("LNCC"), _4c4bm("_]@[@[V_J"), _4c4bm("_Z#sG"), _4c4bm("N__CV"), _4c4bm("XX`I~"), _4c4bm("nHVwV"), _4c4bm("[@x@]Kn]]NV"), _4c4bm("#s[]FAHFIV"), _4c4bm("#s_CF["), "", _4c4bm("E@FA"), _4c4bm("FAF["), _4c4bm("pGN#sGJ]"), _4c4bm("_N]#sJ"), _4c4bm("JdJV"), _4c4bm("MC@LD|FUJ"), _4c4bm("#sFHmV[J#s"), _4c4bm("IFANCFUJ"), _4c4bm("LCNB_"), _4c4bm("LC@AJ"), _4c4bm("p@dJV"), _4c4bm("pFdJV"), _4c4bm("X@]K#s"), _4c4bm("]J#sJ["), _4c4bm("#s_CF["), "", _4c4bm("iuWj}"), _4c4bm("LNCC"), "pop", _4c4bm("LGN]l@KJn["), _4c4bm("I]@BlGN]l@KJ"), _4c4bm("i]iji"), _4c4bm("_Z#sG"), _4c4bm("E@FA"), _4c4bm("JMKau"), _4c4bm("n|vil"), _4c4bm("BjDaF"), _4c4bm("]NAK@B"), _4c4bm("M~#P#sF"), _4c4bm("#sFUJ"), "num", _4c4bm("ykvg`"), _4c4bm("Jjnaf"), _4c4bm("mvX#Pl"), _4c4bm("#s_CF["), "", _4c4bm("LNCC"), _4c4bm("_Z#sG"), "pop", _4c4bm("[@|[]FAH"), _4c4bm("wfINu"), _4c4bm("E@FA"), _4c4bm("DZDdN"), _4c4bm("]NAK@B"), _4c4bm("_Z#sG"), _4c4bm("[Hxu["), "", _4c4bm("N~Nve"), "", _4c4bm("JMKau"), _4c4bm("LNCC"), _4c4bm("[@|[]FAH"), _4c4bm("|BM#s["), _4c4bm("Lze]v"), "tk", _4c4bm("BNHFL"), "06", _4c4bm("YJ]#sF@A"), "w", _4c4bm("_CN[I@]B"), "41", _4c4bm("JW_F]J#s"), "l", _4c4bm("_]@KZLJ]"), _4c4bm("JW_]"), _4c4bm("LF_GJ]"), _4c4bm("[@|[]FAH"), _4c4bm("#sZM#s[]"), _4c4bm("NKCJ]32"), _4c4bm("fYd[@"), _4c4bm("zwjHb"), _4c4bm("EmG|N"), _4c4bm("M#PnKz"), "", "now", "95", _4c4bm("#sZM#s[]"), _4c4bm("|BM#s["), _4c4bm("Lze]v"), _4c4bm("_N]#sJ"), _4c4bm("JAL@KJ"), _4c4bm("#s_CF["), "|", "0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "set", _4c4bm("_]@[@[V_J"), _4c4bm("I@]jNLG"), _4c4bm("LNCC"), _4c4bm("[@|[]FAH"), _4c4bm("#sZM#s[]"), _4c4bm("[@x@]Kn]]NV"), _4c4bm("LGN]l@KJn["), _4c4bm("LGN]l@KJn["), _4c4bm("LGN]l@KJn["), "1", "2", "3", "+", "x", _4c4bm("IC@@]"), _4c4bm("DdHj}"), _4c4bm("]NAK@B"), "", _4c4bm("#sZM#s[]"), _4c4bm("_N]#sJ"), _4c4bm("#s[]FAHFIV"), _4c4bm("IC@@]"), _4c4bm("j^IJK"), "pow", _4c4bm("#sJ[zFA[32"), _4c4bm("#sJ[fA[16"), _4c4bm("ANYFHN[@]"), _4c4bm("XJMK]FYJ]"), "wd", _4c4bm("CNAHZNHJ#s"), _4c4bm("hd#Pg]"), "l", _4c4bm("_CZHFA#s"), _4c4bm("E{mw|"), "ls", _4c4bm("yWWk["), _4c4bm("#PElgF"), _4c4bm("V#sVx["), _4c4bm("K@LZBJA["), _4c4bm("Z#sJ]nHJA["), _4c4bm("LNCC"), _4c4bm("G|fWh"), _4c4bm("LNCC#PGNA[@B"), _4c4bm("p_GNA[@B"), _4c4bm("UEX@~"), _4c4bm("GN#s`XA#P]@_J][V"), "wk", "bu1", _4c4bm("GJNK"), _4c4bm("LGFCKjCJBJA[l@ZA["), "bu3", _4c4bm("ZAKJIFAJK"), _4c4bm("]JCJN#sJ"), _4c4bm("cXcmH"), _4c4bm("ANBJ"), _4c4bm("YJ]#sF@A#s"), _4c4bm("A@KJ"), _4c4bm("YJ]#sF@A"), _4c4bm("KJA@"), "get", _4c4bm("[@|[]FAH"), "bu4", _4c4bm("Xy_bv"), _4c4bm("^ZJ]V|JCJL[@]"), _4c4bm("#s[NLD"), _4c4bm("#P#sHHg"), "dp1", "dp2", _4c4bm("pp_CNVX]FHG[ppMFAKFAHpp"), _4c4bm("lV_]J#s#s"), _4c4bm("pplV_]J#s#spp"), "bu5", _4c4bm("M@KV"), "bu6", _4c4bm("mb^El"), _4c4bm("]J_CNLJ"), "\\s", "g", "", "\\s", "g", _4c4bm("L]JN[JjCJBJA["), "bu7", "all", _4c4bm("HUuIh"), _4c4bm("pp_]@[@pp"), _4c4bm("_]@[@[V_J"), _4c4bm("nLlfU"), "bu8", _4c4bm("]NAK@B"), _4c4bm("HJ[{FBJU@AJ`II#sJ["), _4c4bm("MZ12"), "", _4c4bm("y`KMC"), _4c4bm("vXjjf"), _4c4bm("L@ALN["), _4c4bm("LNCC"), _4c4bm("#s[]FAHFIV"), _4c4bm("_N]#sJ"), _4c4bm("ZbFE["), _4c4bm("BN[LG"), _4c4bm("qt123r(tW+rt123r)+"), _4c4bm("#s_CF["), _4c4bm("pKJINZC[nCH@]F[GB"), _4c4bm("I@]jNLG"), _4c4bm("pKJMZH"), _4c4bm("K{{Ee"), "+", "x", _4c4bm("LNCC"), "", _4c4bm("L@ALN["), _4c4bm("p$N[B"), _4c4bm("Bg|A["), "", _4c4bm("p[@DJA"), _4c4bm("L@ALN["), _4c4bm("ppHJAdJV"), _4c4bm("pF#sa@]BNC"), "", _4c4bm("L@ALN["), _4c4bm("pIFAHJ]_]FA["), _4c4bm("pN__fK"), _4c4bm("pF#sa@]BNC"), _4c4bm("p[@DJA"), _4c4bm("pKJINZC[{@DJA"), _4c4bm("pYJ]#sF@A"), _4c4bm("E@FA"), ";", _4c4bm("LNCC"), _4c4bm("E@FA"), "&", _4c4bm("[@|[]FAH"), _4c4bm("pKJMZH"), _4c4bm("hWmzz"), _4c4bm("L@ALN["), "key", ":", _4c4bm("YNCZJ"), ":ap", "pi", "d", "&", "f", _4c4bm("yHHXf"), "", "id", ":f", "io", _4c4bm("E@FA"), _4c4bm("[@|[]FAH"), _4c4bm("pKJMZH"), _4c4bm("k{#PNf"), _4c4bm("L@ALN["), _4c4bm("|j{^v"), _4c4bm("LNCC"), "", "now", "59", _4c4bm("pF#sa@]BNC"), _4c4bm("ppHJAdJV"), _4c4bm("p[@DJA"), _4c4bm("pIFAHJ]_]FA["), _4c4bm("pN__fK"), _4c4bm("pNCH@#s"), _4c4bm("[@|[]FAH"), _4c4bm("@#PKM#P"), _4c4bm("pKJINZC[{@DJA"), _4c4bm("p$HKD"), _4c4bm("p$H#s"), _4c4bm("p$H#sK"), _4c4bm("LNCC"), _4c4bm("E@FA"), ",", _4c4bm("JAL@KJ"), _4c4bm("_N]#sJ"), _4c4bm("p$H#s_"), _4c4bm("pKJMZH"), "key", _4c4bm("#sFHA|[]"), _4c4bm("p#s[D"), _4c4bm("p#s[J"), _4c4bm("G5#s["), _4c4bm("p@A|FHA"), _4c4bm("L@KJ"), _4c4bm("BJ#s#sNHJ"), "key", _4c4bm("#s_CF["), "|", "0", "1", "2", "3", "4", _4c4bm("pIFAHJ]_]FA["), "fp", "bu4", _4c4bm("pKJMZH"), _4c4bm("hGYx@"), _4c4bm("L@ALN["), _4c4bm("JAL@KJ"), _4c4bm("_N]#sJ"), "now", _4c4bm("p$L_#s"), _4c4bm("p$]K#s"), _4c4bm("p$LC["), _4c4bm("p$B#s"), _4c4bm("pKJMZH"), _4c4bm("L@ALN["), "ms"];
var _3nkbm = Function.prototype.call;
var _2mzbm = [50, 92, 37, 66, 0, 66, 1, 51, 2, 97, 43, 18, 92, 58, 64, 13, 0, 43, 51, 3, 93, 43, 98, 92, 13, 0, 14, 92, 44, -4197, 44, 2189, 96, 44, 2014, 96, 63, 86, 59, 67, 5, 63, 86, 34, 9, 44, -8310, 44, -7464, 96, 44, 15780, 96, 56, 92, 17, 66, 4, 66, 5, 51, 6, 68, 1, 64, 58, 64, 63, 43, 51, 3, 63, 44, -1126, 44, 3263, 96, 44, -2137, 96, 46, 95, 62, 43, 51, 3, 50, 43, 53, 92, 17, 66, 4, 66, 5, 51, 6, 68, 58, 64, 63, 43, 51, 3, 63, 46, 63, 86, 95, 53, 92, 37, 66, 0, 66, 1, 51, 7, 68, 43, 29, 92, 35, 51, 8, 47, 43, 16, 20, 33, 81, 19, 46, 0, 19, 43, 1, 35, 68, 25, 96, 11, 53, 46, 2, 63, 46, 3, 35, 66, 66, 39, 81, 76, 82, 54, 4, 29, 66, 46, 5, 33, 35, 25, 81, 63, 83, 43, 6, 35, 43, 7, 45, 40, 6, 81, 50, 78, 48, 85, 65, 45, 0, 85, 7, 51, 1, 34, 79, 41, 7, 63, 42, 3, -8995, 3, -7447, 80, 3, 16455, 80, 95, 42, 3, 8797, 3, -2176, 80, 3, -6607, 80, 83, 42, 51, 17, 3, 610, 47, 57, 42, 73, 76, 0, 41, 19, 87, 27, 47, 93, 42, 99, 0, 89, 42, 3, -498, 3, 9129, 80, 3, -8631, 80, 11, 42, 79, 109, 3, -6158, 3, 6974, 80, 3, -816, 80, 70, 42, 16, 76, 1, 55, 67, 66, 6, 42, 55, 87, 3, -7410, 3, 9717, 80, 3, -2306, 80, 52, 64, 50, 12, 16, 76, 2, 67, 41, 19, 87, 82, 66, 79, 2, 67, 36, 42, 3, 2648, 3, 2837, 80, 3, -5485, 80, 44, 42, 79, 26, 16, 76, 3, 39, 94, 66, 85, 42, 74, 41, 19, 43, 24, 9, 71, 41, 76, 4, 74, 47, 80, 70, 42, 10, 42, 94, 26, 43, 68, -29, 71, 81, 78, 70, 42, 92, 76, 5, 98, 76, 6, 71, 98, 19, 82, 47, 47, 42, 77, 42, 55, 87, 43, 68, -112, 16, 76, 7, 41, 92, 76, 8, 84, 9, 47, 66, 31, 15, 56, 28, 49, 97, 5157, 97, 5597, 40, 97, -10754, 40, 26, 23, 32, 45, 4, 0, 32, 29, 23, 97, 657, 45, 21, 39, 94, 15, 32, 4, 1, 97, -4301, 97, -487, 40, 97, 4798, 40, 45, 6, 14, 81, 23, 32, 45, 4, 0, 32, 29, 23, 97, 587, 45, 21, 48, 18, 26, 99, 33, 27, 475, 27, -4194, 63, 27, 3719, 63, 5, 95, 81, 49, 4, 0, 81, 38, 95, 27, 657, 49, 52, 46, 97, 4, 81, 62, 6, 58, 4, 1, 81, 49, 1, 42, 55, 73, 0, 73, 1, 65, 2, 95, 23, 33, 99, 51, 65, 3, 13, 45, 0, 67, 65, 4, 49, 23, 41, 99, 45, 0, 21, 99, 92, 73, 5, 73, 6, 65, 7, 75, 71, 67, 99, 61, -503, 61, 6085, 44, 61, -5579, 44, 75, 31, 61, 2618, 61, 354, 44, 61, -2969, 44, 63, 25, 85, 99, 61, 5954, 61, -6898, 44, 61, 944, 44, 10, 99, 60, 9, 75, 65, 6, 82, 23, 99, 62, 99, 8, 82, 59, 5, -12, 45, 0, 84, 99, 51, 65, 8, 75, 31, 61, 7588, 61, -5677, 44, 61, -1910, 44, 67, 40, 99, 60, 57, 92, 73, 5, 73, 6, 65, 7, 28, 13, 48, 75, 23, 65, 4, 75, 51, 65, 9, 93, 61, 3, 25, 61, -8869, 61, 769, 44, 61, 8101, 44, 67, 93, 61, -4590, 61, 475, 44, 61, 4116, 44, 44, 22, 67, 99, 93, 61, 7344, 61, 6061, 44, 61, -13402, 44, 25, 40, 99, 93, 61, 7933, 61, 8785, 44, 61, -16718, 44, 72, 5, -67, 55, 73, 0, 73, 1, 65, 10, 28, 23, 1, 99, 74, 65, 11, 14, 23, 65, 12, 43, 13, 23, 24, 99, 45, 0, 26, 99, 61, 1673, 61, 8679, 44, 61, -10352, 44, 36, 99, 60, 52, 86, 99, 92, 73, 5, 73, 6, 65, 7, 58, 11, 48, 13, 48, 54, 23, 65, 4, 54, 30, 30, 61, 5254, 61, -8793, 44, 61, 3543, 44, 44, 22, 90, 23, 65, 4, 86, 23, 67, 99, 30, 61, -2524, 61, 7187, 44, 61, -4659, 44, 44, 36, 99, 30, 54, 31, 59, 5, -56, 58, 65, 14, 43, 13, 23, 27, 15, 90, 10, 25, 18, 36, 28, 0, 99, 39, 65, 1, 6, 25, 1, 97, 43, 386, 40, 82, 56, 20, 27, 11, 73, 66, 2, 18, 66, 3, 82, 40, 40, 14, 25, 36, 28, 4, 84, 25, 43, 3165, 43, 3394, 85, 43, -6555, 85, 16, 68, 44, 25, 82, 28, 5, 76, 32, 27, 7, 36, 66, 6, 82, 40, 14, 25, 82, 66, 7, 30, 25, 18, 82, 66, 8, 30, 65, 9, 75, 25, 18, 82, 66, 8, 30, 65, 10, 49, 25, 21, 28, 11, 87, 25, 2, 28, 11, 26, 25, 43, 1155, 43, 5692, 85, 43, -6847, 85, 24, 25, 96, 33, 22, 17, 41, 71, 43, -1980012541, 43, 2115155046, 85, 43, 1414414323, 85, 29, 33, 25, 42, 17, 41, 71, 43, -601859455, 43, -421093146, 85, 43, 1932475087, 85, 29, 33, 25, 69, 25, 17, 16, 15, 77, -36, 21, 2, 76, 65, 5, 65, 5, 25, 18, 66, 12, 30, 25, 50, 61, 3, 0, 41, 1, 56, 83, 24, 37, 3, 2, 59, 63, 30, 3, 3, 63, 1, 8373, 1, -543, 39, 1, -7830, 39, 1, -1198, 1, -539, 39, 1, 1752, 39, 98, 52, 24, 59, 15, 63, 56, 3, 3, 63, 1, 2424, 1, -393, 39, 1, -2016, 39, 30, 75, 24, 14, 0, 78, 24, 45, 79, 95, 3, 4, 87, 3, 5, 1, 7224, 1, -916, 39, 1, -6308, 39, 56, 54, 24, 2, 3, 6, 37, 3, 7, 1, 5417, 1, 571, 39, 1, -5981, 39, 47, 1, 1597, 1, 9367, 39, 1, -10932, 39, 43, 33, 1, -6504, 1, 8833, 39, 1, -2232, 39, 30, 1, 3399, 1, 1493, 39, 1, -4797, 39, 8, 1, 9465, 1, 9344, 39, 1, -18777, 39, 39, 56, 7, 24, 85, 3, 8, 4, 56, 24, 95, 96, 1, -3284, 1, 8282, 39, 1, -4998, 39, 94, 40, -90, 72, 15, 85, 56, 3, 3, 85, 97, 30, 78, 3, 9, 41, 1, 56, 48, 10, 49, 67, 23, 0, 36, 89, 8, 27, 1, 25, 89, 20, 86, 77, 44, 2016, 44, 3152, 13, 44, -5164, 13, 35, 32, 89, 8, 64, 2, 44, 5619, 44, -1597, 13, 44, -4012, 13, 42, 64, 3, 41, 92, 44, 8418, 44, -3284, 13, 44, -5134, 13, 35, 78, 89, 96, 86, 77, 24, 35, 21, 89, 8, 64, 4, 63, 49, 40, 23, 5, 15, 23, 6, 35, 24, 13, 8, 64, 7, 63, 49, 8, 64, 8, 8, 64, 9, 44, 226, 44, -3750, 13, 44, 3536, 13, 40, 35, 44, -5806, 44, -3682, 13, 44, 9489, 13, 35, 23, 5, 15, 23, 6, 35, 13, 40, 13, 64, 10, 43, 11, 59, 34, 89, 8, 64, 7, 22, 31, 35, 64, 12, 31, 28, 44, 15, 2, 80, 89, 22, 75, 31, 59, 64, 12, 31, 44, -6586, 44, 4890, 13, 44, 1711, 13, 35, 58, 89, 48, 0, 10, 89, 97, 59, 76, 64, 13, 44, 4669, 44, -6596, 13, 44, 1932, 13, 72, 75, 60, 64, 14, 41, 44, -6600, 44, -360, 13, 44, 6996, 13, 35, 92, 44, -6030, 44, -4261, 13, 44, 10304, 13, 13, 44, 4958, 44, 2788, 13, 44, -7710, 13, 56, 64, 15, 44, -1522, 44, 18, 13, 44, 1540, 13, 59, 59, 89, 8, 64, 16, 60, 3, 44, 4266, 44, 3159, 13, 44, -7425, 13, 35, 94, -73, 19, 75, 76, 59, 64, 12, 76, 1, 35, 10, 64, 17, 43, 11, 59, 26, 38, 55, 0, 87, 57, 46, 43, 83, 57, 48, 71, 57, 93, 46, 46, 84, 67, 74, 57, 96, 41, 0, 12, 41, 1, 60, 23, 28, 82, 90, 91, 20, 77, 41, 2, 53, 49, 57, 96, 41, 3, 40, 1302, 40, 4981, 59, 40, -6283, 59, 64, 90, 22, 3, 93, 11, 85, 57, 34, 57, 84, 46, 43, 33, 16, -50, 29, 4, 17, 57, 40, 220, 40, -9780, 59, 40, 9560, 59, 52, 57, 93, 49, 12, 41, 1, 60, 77, 43, 54, 42, 28, 40, 2276, 40, 3195, 59, 40, -5471, 59, 88, 75, 57, 31, 77, 99, 67, 59, 17, 57, 77, 99, 77, 77, 43, 54, 42, 40, -4611, 40, -1524, 59, 40, 6136, 59, 42, 67, 97, 57, 10, 57, 96, 41, 5, 54, 77, 43, 90, 16, -56, 31, 25, 86, 6, 70, 13, 67, 24, 41, 0, 76, 78, 29, -9668, 29, 7860, 43, 29, 1808, 43, 6, 78, 16, 85, 57, 13, 1, 29, 4285, 29, -7238, 43, 29, 2954, 43, 58, 53, 34, 35, 91, 13, 2, 35, 90, 64, 98, 2, 2, 27, 56, 82, 29, -106, 29, -8917, 43, 29, 9028, 43, 24, 34, 90, 64, 98, 29, -253, 29, 6, 43, 29, 283, 43, 2, 31, 29, -2896, 29, -5345, 43, 29, 8273, 43, 43, 29, -274, 29, 2589, 43, 29, -2279, 43, 1, 13, 3, 29, -6678, 29, 496, 43, 29, 6218, 43, 91, 43, 76, 78, 60, 78, 64, 90, 11, 3, 94, -89, 82, 96, 84, 10, 13, 70, 0, 44, 70, 1, 91, 58, 26, 58, 10, 98, 58, 17, 57, 2, 76, 3, 58, 17, 57, 4, 76, 5, 58, 17, 57, 6, 76, 7, 58, 17, 57, 8, 76, 9, 58, 17, 57, 10, 76, 11, 58, 17, 68, 89, 5, 76, 12, 58, 17, 33, 89, 34, 19, 76, 13, 58, 17, 17, 20, 3, 17, 20, 5, 61, 17, 20, 13, 61, 17, 20, 7, 61, 17, 20, 9, 61, 17, 20, 11, 61, 17, 20, 12, 61, 17, 20, 13, 61, 56, 58, 37, 35, 26, 19, 43, 14, 5, 43, 15, 96, -1988, 96, 2350, 61, 96, -362, 61, 96, 1571, 96, -7495, 61, 96, 5932, 61, 72, 76, 16, 58, 1, 43, 17, 1, 43, 18, 1, 43, 19, 1, 43, 20, 17, 20, 3, 17, 20, 5, 72, 17, 20, 7, 72, 17, 20, 16, 72, 17, 20, 9, 61, 17, 20, 11, 72, 17, 20, 12, 61, 17, 20, 13, 61, 14, 31, 13, 29, 68, 36, 83, 35, 22, 0, 97, 16, 67, 82, 1, 98, 6, 16, 22, 2, 33, 16, 27, 54, 14, -1502, 14, -4079, 11, 14, 5593, 11, 84, 82, 3, 14, 1392, 14, -6483, 11, 14, 5091, 11, 14, 4341, 14, 7905, 11, 14, -12234, 11, 43, 62, 16, 55, 34, 91, 85, 73, 86, 57, 59, 16, 93, 36, 82, 4, 15, 52, 43, 11, 97, 16, 93, 15, 54, 73, 84, 11, 97, 16, 93, 15, 54, 86, 84, 11, 97, 16, 93, 85, 38, 16, 80, 54, 18, 54, 99, 84, 84, 11, 97, 16, 93, 36, 82, 5, 15, 91, 43, 11, 97, 16, 99, 16, 9, 82, 6, 93, 84, 50, 16, 45, 82, 7, 12, 84, 64, 74, 26, 80, 50, 12, 66, 91, 486, 88, 16, 0, 70, 1, 88, 67, 50, 91, 8921, 91, -8401, 1, 91, -520, 1, 55, 50, 83, 218, 18, 73, 34, 41, 211, 11, 2, 24, 3, 68, 4, 81, 5, 96, 6, 123, 7, 138, 8, 151, 9, 153, 10, 168, 11, 177, 12, 198, 96, 16, 13, 14, 88, 50, 96, 16, 13, 23, 91, -6000, 91, -9747, 1, 91, 15749, 1, 43, 50, 96, 16, 13, 64, 91, 14, 43, 50, 96, 16, 13, 30, 91, 3440, 91, 9705, 1, 91, -13123, 1, 43, 50, 83, -73, 79, 92, 14, 92, 15, 16, 16, 30, 60, 43, 50, 83, -86, 95, 20, 91, 4445, 91, 8599, 1, 91, -13032, 1, 89, 56, 50, 83, -101, 85, 66, 61, 88, 16, 17, 82, 16, 18, 91, -6616, 91, 9646, 1, 91, -3030, 1, 91, -1415, 91, -3240, 1, 91, 4663, 1, 43, 22, 95, 20, 91, -3124, 91, -1815, 1, 91, 4977, 1, 89, 29, 50, 83, -143, 79, 92, 14, 92, 15, 16, 16, 23, 44, 43, 50, 83, -156, 83, -158, 95, 20, 91, -942, 91, 16, 1, 91, 942, 1, 89, 54, 50, 83, -173, 42, 16, 19, 96, 88, 87, 50, 83, -182, 9, 66, 65, 88, 10, 50, 95, 20, 91, -3352, 91, 1177, 1, 91, 2177, 1, 89, 81, 50, 83, -203, 79, 92, 14, 92, 15, 16, 16, 14, 7, 43, 50, 83, -216, 83, 7, 17, 0, 3, 3, 71, -222, 31, 23, 35, 77, 84, 0, 35, 91, 9, 24, 78, 42, 52, 46, 2659, 46, 6702, 10, 46, -9356, 10, 10, 46, 3622, 46, -2264, 10, 46, -1346, 10, 72, 85, 70, 0, 52, 63, 66, 51, 35, 51, 8, 66, 10, 0, 8, 38, 89, 58, 60, 22, 67, 14, 24, 60, 74, 85, 14, 31, 9254, 31, -9641, 17, 31, 419, 17, 72, 79, 60, 87, 3, 13, 38, 0, 16, 76, 38, 1, 16, 31, 2, 38, 2, 16, 29, 60, 87, 2, 13, 38, 3, 16, 76, 38, 4, 16, 2, 60, 31, 2309, 31, -7743, 17, 31, 5436, 17, 70, 86, 5, 53, 86, 6, 31, 4968, 31, -5759, 17, 31, 795, 17, 70, 86, 7, 81, 27, 72, 17, 78, 60, 38, 8, 95, 60, 31, -113, 31, 9114, 17, 31, -9001, 17, 34, 60, 37, 63, 92, 99, 70, 86, 5, 31, -6939, 31, 9834, 17, 31, -2892, 17, 70, 86, 7, 81, 56, 72, 58, 17, 95, 60, 51, 73, 31, -8959, 31, -2969, 17, 31, 11929, 17, 23, 50, 1, 23, 92, 84, 70, 86, 5, 31, -7717, 31, -5362, 17, 31, 13081, 17, 70, 86, 7, 81, 56, 72, 58, 17, 95, 60, 55, 60, 51, 73, 50, 18, -66, 92, 33, 31, 1672, 31, -8590, 17, 31, 6927, 17, 50, 1, 27, 92, 8, 86, 9, 31, 2157, 31, 390, 17, 31, -2547, 17, 31, -8381, 31, -8251, 17, 31, 16641, 17, 92, 33, 23, 27, 17, 95, 60, 74, 86, 10, 92, 72, 57, 60, 20, 86, 11, 48, 72, 66, 61, 4, 86, 19, 15, 1, 14, 80, 0, 28, 80, 1, 10, 14, 80, 2, 75, -7448, 75, -9316, 25, 75, 16766, 25, 75, 3678, 75, 8992, 25, 75, -12638, 25, 39, 39, 20, 48, 1, 10, 14, 80, 2, 75, -7110, 75, 8010, 25, 75, -898, 25, 75, 481, 75, 1501, 25, 75, -1950, 25, 39, 76, 9, 1, 13, 86, 75, 3377, 75, 579, 25, 75, -3948, 25, 95, 56, 1, 41, 86, 32, 95, 59, 1, 34, 51, 32, 8, 80, 3, 75, 5934, 75, -3841, 25, 75, -2093, 25, 47, 34, 60, 1, 8, 80, 3, 75, 2572, 75, -8916, 25, 75, 6348, 25, 68, 34, 60, 31, 30, 8, 80, 3, 75, -3652, 75, -7413, 25, 75, 11065, 25, 68, 34, 60, 1, 8, 80, 3, 75, 6281, 75, 9884, 25, 75, -16161, 25, 47, 34, 60, 1, 12, 86, 32, 95, 72, 64, 64, 79, 46, -4054, 46, 6814, 76, 46, -2758, 76, 73, 30, 29, 18, 79, 21, 73, 71, 0, 46, -5953, 46, 4328, 76, 46, 1625, 76, 46, 3324, 46, 5343, 76, 46, -8411, 76, 46, -9014, 46, 3364, 76, 46, 5650, 76, 22, 99, 29, 46, -5835, 46, -8027, 76, 46, 14118, 76, 15, 79, 21, 73, 46, -7422, 46, -9544, 76, 46, 16966, 76, 38, 37, 3, 23, 50, 48, 10, 14, 10, 61, 10, 71, 10, 43, 10, 92, 10, 16, 10, 57, 10, 22, 58, 10, 84, 65, 52, 0, 52, 1, 29, 11, 13, -6281, 13, -906, 62, 13, 7188, 62, 23, 9, 13, -1820, 13, 7719, 62, 13, -5899, 62, 53, 2, 10, 84, 49, 52, 3, 37, 17, 96, 95, 4, 13, 7065, 13, -5049, 62, 13, -2016, 62, 49, 52, 3, 81, 82, 29, 11, 13, -4055, 13, -2856, 62, 13, 6911, 62, 23, 9, 13, -6257, 13, 9209, 62, 13, -2951, 62, 53, 5, 10, 84, 34, 49, 52, 6, 83, 75, 9, 15, 96, 95, 7, 13, -3910, 13, -5711, 62, 13, 9621, 62, 8, 14, 82, 29, 12, 13, -1089, 13, 9440, 62, 13, -8351, 62, 8, 23, 3, 14, 81, 9, 10, 13, -8800, 13, -3382, 62, 13, 12183, 62, 72, 53, 8, 10, 13, 1616, 13, -1911, 62, 13, 295, 62, 54, 10, 96, 95, 9, 98, 34, 13, 501, 56, 65, 82, 9, 18, 96, 95, 10, 98, 34, 13, 382, 56, 65, 82, 9, 6, 96, 52, 11, 65, 87, 37, 12, 74, 13, 8191, 13, 1407, 62, 13, -9597, 62, 12, 54, 10, 98, 34, 13, 448, 56, 65, 52, 12, 87, 9, 10, 98, 34, 13, 426, 56, 65, 52, 12, 87, 37, 12, 74, 13, 878, 13, 9393, 62, 13, -10269, 62, 12, 54, 10, 49, 52, 13, 37, 38, 13, 8809, 13, 9583, 62, 13, -18391, 62, 72, 40, 34, 49, 52, 13, 45, 56, 95, 14, 61, 96, 52, 15, 82, 30, 37, 12, 74, 13, 8686, 13, 7770, 62, 13, -16452, 62, 12, 54, 10, 49, 52, 13, 37, 40, 13, 3105, 13, 9586, 62, 13, -12690, 62, 72, 40, 34, 49, 52, 13, 46, 56, 95, 14, 71, 98, 34, 13, 455, 56, 82, 30, 37, 12, 74, 13, 7455, 13, 2636, 62, 13, -10083, 62, 12, 54, 10, 65, 52, 16, 9, 4, 65, 52, 17, 37, 12, 74, 13, -1031, 13, -8839, 62, 13, 9886, 62, 12, 54, 10, 65, 96, 52, 18, 27, 37, 6, 74, 13, 32, 12, 54, 10, 65, 52, 0, 95, 19, 98, 34, 13, 617, 56, 56, 37, 12, 74, 13, 5436, 13, -9407, 62, 13, 4035, 62, 12, 54, 10, 84, 74, 53, 20, 10, 84, 85, 53, 21, 10, 84, 34, 66, 52, 22, 60, 75, 9, 12, 13, 6546, 13, -2201, 62, 13, -4345, 62, 8, 43, 75, 29, 12, 13, -2890, 13, -2140, 62, 13, 5030, 62, 8, 23, 4, 43, 52, 23, 9, 10, 13, -3236, 13, -1800, 62, 13, 5037, 62, 72, 53, 24, 10, 13, 770, 13, -1951, 62, 13, 1181, 62, 38, 10, 88, 25, 25, 86, 37, 17, 34, 41, 52, 26, 86, 37, 10, 96, 52, 27, 41, 52, 26, 52, 28, 75, 18, 10, 88, 25, 25, 86, 37, 15, 34, 41, 52, 29, 86, 37, 8, 34, 41, 52, 29, 52, 30, 86, 3, 10, 35, 9, 2, 67, 37, 12, 59, 13, 8141, 13, 4187, 62, 13, -12327, 62, 12, 38, 10, 88, 25, 21, 86, 37, 44, 13, -5520, 13, -3032, 62, 13, 8552, 62, 8, 68, 52, 31, 30, 37, 29, 13, -3384, 13, 1723, 62, 13, 1661, 62, 8, 68, 52, 31, 52, 32, 30, 37, 12, 59, 13, -6349, 13, 2792, 62, 13, 3559, 62, 12, 38, 10, 88, 25, 24, 86, 37, 12, 59, 13, 175, 13, 4963, 62, 13, -5134, 62, 12, 38, 10, 13, 6414, 13, -5010, 62, 13, -1404, 62, 8, 17, 30, 37, 100, 13, -7804, 13, -5480, 62, 13, 13285, 62, 72, 34, 51, 34, 17, 98, 34, 13, 581, 56, 82, 94, 75, 9, 33, 13, 145, 13, 4022, 62, 13, -4167, 62, 8, 92, 75, 9, 20, 34, 92, 52, 33, 94, 75, 9, 12, 13, 9047, 13, -2438, 62, 13, -6609, 62, 8, 92, 75, 29, 12, 13, 2907, 13, 4960, 62, 13, -7867, 62, 8, 23, 18, 40, 34, 92, 95, 34, 28, 33, 56, 95, 14, 16, 98, 34, 13, 516, 56, 82, 75, 37, 12, 59, 13, -3726, 13, -7364, 62, 13, 11098, 62, 12, 38, 10, 84, 59, 53, 35, 10, 13, 4900, 13, -2523, 62, 13, -2377, 62, 2, 10, 1, 34, 96, 52, 36, 22, 82, 78, 10, 36, 52, 37, 7, 10, 11, 37, 37, 13, -3484, 13, 8138, 62, 13, -4653, 62, 72, 40, 34, 11, 56, 95, 14, 11, 98, 34, 13, 372, 56, 82, 30, 37, 12, 69, 13, -9606, 13, -177, 62, 13, 9784, 62, 12, 2, 10, 11, 37, 37, 13, 131, 13, 2116, 62, 13, -2246, 62, 72, 40, 34, 11, 56, 95, 14, 11, 98, 34, 13, 370, 56, 82, 30, 37, 12, 69, 13, -9958, 13, -5687, 62, 13, 15647, 62, 12, 2, 10, 99, 91, 98, 34, 13, 362, 56, 39, 52, 38, 95, 34, 28, 64, 10, 77, 37, 40, 96, 95, 39, 13, -2739, 13, -1466, 62, 13, 4206, 62, 72, 40, 34, 77, 56, 95, 14, 77, 98, 34, 13, 591, 56, 82, 82, 37, 12, 69, 13, 5075, 13, 7217, 62, 13, -12288, 62, 12, 2, 10, 36, 52, 40, 73, 10, 36, 52, 41, 4, 10, 15, 37, 29, 5, 37, 26, 5, 15, 44, 13, -357, 13, -1762, 62, 13, 2121, 62, 6, 37, 12, 69, 13, -4689, 13, -9513, 62, 13, 14210, 62, 12, 2, 10, 65, 52, 42, 37, 12, 69, 13, -7990, 13, -2509, 62, 13, 10515, 62, 12, 2, 10, 65, 52, 43, 9, 4, 65, 52, 44, 37, 12, 69, 13, 6457, 13, -3729, 62, 13, -2696, 62, 12, 2, 10, 84, 69, 53, 45, 10, 84, 34, 66, 52, 46, 89, 75, 9, 12, 13, 6023, 13, 5400, 62, 13, -11423, 62, 8, 57, 75, 29, 12, 13, -3697, 13, 8741, 62, 13, -5044, 62, 8, 23, 4, 57, 52, 23, 9, 10, 13, 5677, 13, -1070, 62, 13, -4606, 62, 72, 53, 47, 10, 13, 6826, 13, -5934, 62, 13, -892, 62, 79, 10, 97, 32, 9, 28, 97, 95, 34, 28, 32, 9, 21, 96, 95, 48, 98, 34, 13, 628, 56, 97, 95, 34, 28, 95, 49, 19, 50, 88, 52, 82, 82, 37, 12, 26, 13, -8646, 13, -9048, 62, 13, 17695, 62, 12, 79, 10, 97, 37, 44, 97, 52, 34, 37, 39, 97, 52, 34, 52, 34, 37, 32, 97, 52, 34, 52, 34, 95, 34, 28, 37, 22, 98, 34, 13, 605, 56, 97, 52, 34, 52, 34, 95, 34, 28, 95, 49, 19, 53, 88, 52, 82, 75, 32, 37, 12, 26, 13, -5289, 13, 8291, 62, 13, -3000, 62, 12, 79, 10, 65, 37, 12, 65, 52, 12, 37, 7, 66, 37, 4, 66, 52, 55, 32, 37, 12, 26, 13, -9966, 13, -2201, 62, 13, 12171, 62, 12, 79, 10, 84, 26, 53, 56, 10, 80, 10, 13, 7390, 13, -6897, 62, 13, -493, 62, 31, 10, 34, 66, 52, 57, 75, 9, 14, 13, -840, 13, 1093, 62, 13, -253, 62, 8, 66, 52, 57, 75, 29, 11, 13, 7514, 13, 8873, 62, 13, -16386, 62, 23, 109, 96, 95, 58, 34, 66, 52, 57, 63, 82, 9, 12, 13, 6553, 13, -1224, 62, 13, -5329, 62, 8, 80, 75, 29, 12, 13, 4401, 13, -3164, 62, 13, -1237, 62, 8, 23, 5, 80, 88, 59, 27, 70, 52, 60, 75, 29, 56, 13, 5274, 13, -5732, 62, 13, 458, 62, 8, 66, 52, 57, 30, 29, 31, 96, 95, 61, 34, 66, 52, 57, 82, 29, 11, 13, -5312, 13, -8521, 62, 13, 13833, 62, 23, 9, 13, -1325, 13, -2353, 62, 13, 3682, 62, 23, 9, 13, -3970, 13, -9696, 62, 13, 13669, 62, 23, 9, 13, -6610, 13, 9103, 62, 13, -2491, 62, 31, 10, 84, 20, 53, 62, 10, 84, 76, 34, 13, 2147, 13, -9876, 62, 13, 7741, 62, 56, 53, 63, 10, 55, 91, 93, 95, 64, 28, 42, 10, 84, 13, -3518, 13, 3978, 62, 13, -460, 62, 90, 75, 29, 11, 13, -3763, 13, -8040, 62, 13, 11803, 62, 23, 11, 90, 13, 9417, 13, -7994, 62, 13, -1363, 62, 44, 53, 65, 10, 84, 47, 150, 10, 99, 92, 19, 92, 52, 92, 15, 92, 39, 92, 74, 3, 92, 8, 0, 78, 92, 62, 72, 67, 90, 1, 62, 67, 90, 2, 62, 62, 72, 8, 0, 90, 3, 31, 43, 61, 43, 90, 4, 39, 38, 82, 98, 82, 90, 4, 15, 20, 82, 53, 82, 90, 4, 52, 70, 82, 41, 43, 90, 4, 19, 29, 72, 49, 468, 43, 82, 37, 92, 42, 90, 5, 14, 90, 6, 31, 51, 29, 67, 90, 7, 65, 31, 82, 90, 4, 31, 49, -7126, 49, -6101, 22, 49, 13243, 22, 49, 1391, 49, 4027, 22, 49, -5390, 22, 86, 32, 3, 8, 0, 43, 43, 85, 92, 71, 90, 8, 11, 9, 43, 13, 92, 6, 51, 32, 6, 49, 735, 49, -5901, 22, 49, 5166, 22, 5, 90, 10, 8, 0, 43, 56, 92, 34, 11, 94, 92, 8, 0, 75, 92, 57, 90, 12, 16, 43, 92, 23, 72, 34, 13, 67, 90, 14, 29, 72, 49, 423, 43, 59, 22, 29, 72, 49, 693, 43, 22, 71, 22, 29, 72, 49, 355, 43, 82, 58, 22, 82, 92, 58, 73, 36, 78, 15, 69, 72, 69, 8, 69, 53, 9, 61, 92, 27, 36, 50, 9, 34, 2, 25, 58, 0, 80, 16, 58, 1, 80, 5, 92, 41, 2, 8, 61, 81, 55, 4016, 55, -6002, 93, 55, 1986, 93, 97, 89, 3, 61, 64, 69, 40, 82, 68, 69, 43, 9, 58, 3, 41, 4, 6, 9, 55, 694, 92, 92, 49, 92, 41, 2, 68, 61, 81, 62, 69, 59, 37, 22, 27, 54, 18, 52, 42, 2, 0, 6, 1, 31, 43, 9, 58, 3, 41, 4, 83, 92, 14, 92, 41, 2, 72, 30, 41, 5, 37, 38, 46, 79, 81, 86, 69, 40, 21, 30, 41, 5, 37, 83, 46, 79, 86, 69, 40, 10, 30, 41, 5, 37, 38, 46, 79, 86, 69, 4, 3, 74, 28, 17, 38, 8, 0, 56, 37, 1, 31, 53, 2, 28, 17, 90, 61, 15, 4, 60, 6, 22, 79, 378, 15, 8, 3, 90, 15, 36, 60, 77, 81, 2, 22, 53, 4, 28, 69, 2, 65, 81, 4, 69, 4, 65, 65, 96, 28, 17, 7, 53, 5, 28, 7, 18, 95, 73, 10, 9, 22, 0, 16, 1, 12, 61, 91, 78, 22, 0, 16, 1, 92, 2, 61, 91, 64, 2, 22, 0, 16, 1, 92, 3, 61, 91, 64, 3, 22, 0, 16, 1, 92, 4, 1, 5, 92, 5, 53, 3, 92, 6, 61, 91, 64, 4, 22, 0, 16, 1, 20, 61, 91, 64, 5, 22, 0, 16, 1, 92, 7, 61, 91, 64, 6, 22, 0, 16, 1, 40, 61, 91, 64, 7, 22, 0, 16, 1, 87, 61, 91, 64, 8, 22, 0, 16, 1, 33, 61, 91, 64, 9, 22, 0, 16, 1, 88, 61, 91, 16, 8, 22, 9, 61, 34, 94, 68, 53, 3, 10, 3, 24, 26, 61, 36, 56, 0, 61, 94, 33, 56, 1, 76, 2, 36, 59, 3, 86, 26, 70, 89, 33, 56, 3, 54, 36, 74, 3, 72, 26, 18, 4, 83, 56, 5, 91, 25, 26, 75, 685, 36, 56, 6, 70, 25, 26, 75, 681, 36, 33, 32, 33, 56, 0, 10, 30, 33, 33, 3, 30, 37, 79, 80, 34, 0, 97, 1, 38, 80, 34, 2, 38, 1, 7, 43, 7, 56, 14, 56, 73, 16, 30, 20, 99, 98, 567, 2, 42, 18, 74, 0, 42, 98, 2, 74, 1, 42, 98, 3, 74, 2, 42, 98, 4, 74, 3, 42, 98, 5, 74, 4, 42, 98, 6, 82, 35, 5, 42, 98, 7, 20, 99, 98, 655, 2, 42, 98, 8, 74, 6, 42, 98, 9, 74, 7, 42, 98, 10, 74, 6, 42, 98, 11, 74, 8, 42, 98, 12, 74, 6, 42, 98, 13, 20, 99, 98, 330, 2, 42, 98, 14, 74, 9, 42, 98, 15, 20, 99, 98, 532, 2, 42, 96, 10, 74, 6, 2, 91, 56, 33, 99, 26, 86, 83, 96, 11, 9, 2, 80, 56, 22, 99, 95, 12, 82, 96, 13, 75, 20, 99, 98, 695, 2, 96, 14, 26, 82, 35, 15, 83, 27, 83, 96, 16, 14, 46, 83, 83, 56, 46, 67, 72, 2, 96, 27, 50, 0, 30, 27, 99, 16, 1, 82, 56, 27, 38, 37, 6, 62, 37, 20, 405, 55, 41, 88, 27, 25, 50, 2, 69, 48, 27, 5, 3, 76, 24, 63, 16, 4, 5, 5, 5, 6, 44, 5, 7, 5, 8, 89, 16, 9, 82, 34, 3, 50, 0, 30, 7, 24, 63, 9, 16, 10, 33, 5, 6, 41, 18, 11, 27, 63, 16, 12, 5, 11, 5, 6, 44, 5, 7, 85, 30, 27, 60, 78, 27, 23, 76, 126, 63, 16, 13, 23, 19, 41, 22, 27, 63, 16, 14, 23, 19, 41, 14, 27, 17, 37, 19, 55, 16, 15, 19, 1, 41, 16, 16, 50, 17, 55, 81, 27, 13, 16, 18, 77, 16, 19, 79, 55, 55, 26, 27, 63, 16, 20, 65, 6, 25, 49, 42, 64, 46, 54, 27, 84, 37, 5, 21, 62, 37, 20, 667, 55, 87, 37, 60, 23, 12, 22, 65, 12, 23, 79, 12, 24, 73, 12, 25, 80, 12, 26, 37, 20, -7809, 20, 8386, 69, 20, -575, 69, 31, 69, 41, 27, 60, 79, 12, 24, 73, 12, 25, 80, 12, 26, 78, 27, 63, 16, 27, 60, 45, 12, 28, 62, 37, 20, 466, 55, 12, 29, 55, 27, 52, 68, 5, 5, 34, 3, 5, 11, 76, 18, 63, 16, 27, 60, 43, 12, 28, 62, 37, 20, 446, 55, 12, 29, 55, 7, 16, 63, 16, 27, 60, 86, 12, 28, 62, 37, 20, 414, 55, 12, 29, 55, 27, 52, 68, 21, 59, 76, 0, 51, 16, 81, 36, 42, 59, 66, 26, 575, 83, 62, 0, 19, 1, 83, 45, 42, 26, 1195, 26, -4287, 86, 26, 3092, 86, 33, 42, 72, 103, 99, 84, 1, 97, 96, 5, 2, 12, 3, 29, 4, 44, 5, 71, 6, 94, 8, 66, 82, 66, 26, 2608, 26, -7821, 86, 26, 5215, 86, 69, 50, 42, 72, -34, 65, 66, 26, 7759, 26, 8929, 86, 26, -16687, 86, 83, 48, 42, 72, -49, 82, 39, 7, 40, 8, 42, 82, 19, 2, 82, 73, 9, 70, 29, 5, 19, 2, 72, 4, 82, 73, 9, 40, 9, 42, 72, -76, 74, 66, 39, 10, 60, 73, 11, 62, 12, 4, 83, 78, 42, 46, 62, 13, 23, 62, 14, 4, 83, 83, 13, 72, -101, 72, 7, 43, 0, 7, 7, 30, -107, 79, 83, 54, 38, 68, 78, 0, 62, 35, 38, 59, 78, 1, 80, 91, 92, 38, 81, 55, 53, 20, 3, 80, 6, 59, 78, 2, 62, 38, 59, 78, 3, 62, 89, 38, 59, 78, 4, 55, 40, 34, 63, 38, 57, 81, 21, 5, 79, 81, 98, 325, 91, 78, 6, 68, 78, 0, 62, 14, 71, 28, 7, 34, 34, 38, 7, 81, 22, 80, 36, 90, 6, 60];
(function (_$b, _$F) {
    var iI = a092750F,
        _$Q = _$b();
    while (!![]) {
        try {
            var _$U = -parseInt(iI(0x1b7)) / (0xb66 + 0x1d4a + -0x28af * 0x1) + -parseInt(iI(0x1a9)) / (0xdf8 + -0x5ac + -0x1 * 0x84a) + -parseInt(iI(0x29f)) / (-0xa * 0x1b + -0x1f * -0x109 + -0x1a2 * 0x13) * (-parseInt(iI(0x179)) / (0x10a7 + -0x2e * 0xcc + 0x1405 * 0x1)) + -parseInt(iI(0x20c)) / (0x347 * 0x3 + 0x23c9 + -0xf33 * 0x3) + parseInt(iI(0x205)) / (-0x3c4 * 0x2 + -0x2f * -0x8d + -0x1255) + -parseInt(iI(0x1b3)) / (0x179b * -0x1 + -0x1123 + -0x31 * -0xd5) + -parseInt(iI(0x218)) / (-0x78d * -0x5 + 0x16e5 * -0x1 + 0x34 * -0x49) * (-parseInt(iI(0x240)) / (-0x1db3 + 0x195d * 0x1 + 0x45f));
            if (_$U === _$F) break; else _$Q['push'](_$Q['shift']());
        } catch (_$j) {
            _$Q['push'](_$Q['shift']());
        }
    }
})(a092750b, 0x3fe * 0x15d + -0x12daf7 + 0x5 * 0x56109);


traverse(ast, {
    VariableDeclaration(path) {
        var {node} = path
        if (node.declarations.length > 1) {
            var res = node.declarations.map(refnode => types.variableDeclaration(node.kind, [refnode]))
            path.replaceWithMultiple(res)
        }
    }
})

var temp = ["a092750F",]
traverse(ast, {
    VariableDeclarator(path) {
        var {node, scope} = path
        if (types.isIdentifier(node.init) && temp.includes(node.init.name) && types.isIdentifier(node.id)) {
            var name = node.id.name
            temp.push(name)
            var binding = scope.getBinding(name)
            if (binding && binding.constant) {
                binding.referencePaths.forEach(refpath => {
                    if (types.isCallExpression(refpath.parentPath.node) && types.isNumericLiteral(refpath.parentPath.node.arguments[0])) {
                        var value = refpath.parentPath.node.arguments[0].value
                        var res = a092750F(value)
                        refpath.parentPath.replaceWith(types.stringLiteral(res))
                    }
                })
            }
            path.remove()
        }
    }
})

traverse(ast, {
    CallExpression(path) {
        var {node} = path
        if (types.isIdentifier(node.callee) && node.callee.name === "_4c4bm" && types.isStringLiteral(node.arguments[0])) {
            var argument = node.arguments[0].value
            var res = _4c4bm(argument)
            path.replaceWith(types.stringLiteral(res))
        }
    }
})
for (let i = 0; i < 5; i++) {
    var str_temp = {}
    traverse(ast, {
        ObjectProperty(path) {
            var {node} = path
            if (types.isStringLiteral(node.key) && (types.isStringLiteral(node.value) || types.isNumericLiteral(node.value)) &&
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
    traverse(ast, {
        MemberExpression(path) {
            var {node} = path;
            if (types.isIdentifier(node.object)) {
                var name = node.object.name;
                var key = node.property.name || node.property.value;

                // 严谨判断：对象存在 且 属性确实被记录在字典里
                if (str_temp[name] && str_temp[name].hasOwnProperty(key)) {
                    var value = str_temp[name][key];

                    // 只有当 value 不是 undefined 时才替换
                    if (value !== undefined) {
                        path.replaceWith(types.valueToNode(value));
                    }
                }
            }
        }
    });

    var bin_temp = {}
    traverse(ast, {
        ObjectProperty(path) {
            var {node} = path
            if (types.isStringLiteral(node.key) && types.isFunctionExpression(node.value) && types.isVariableDeclarator(path.parentPath.parentPath.node) &&
                types.isBlockStatement(node.value.body) && node.value.body.body.length === 1 &&
                types.isReturnStatement(node.value.body.body[0]) && (types.isBinaryExpression(node.value.body.body[0].argument) || types.isLogicalExpression(node.value.body.body[0].argument))) {
                var name = path.parentPath.parentPath.node.id.name
                var key = node.key.value
                var ope = node.value.body.body[0].argument.operator
                if (!bin_temp[name]) {
                    bin_temp[name] = {}
                }
                bin_temp[name][key] = ope
            }
        }
    })
    traverse(ast, {
        CallExpression(path) {
            var {node} = path
            if (types.isIdentifier(node.callee.object)) {
                var name = node.callee.object.name
                var key = node.callee.property.name || node.callee.property.value
                if (bin_temp[name] && bin_temp[name][key]) {
                    var ope = bin_temp[name][key]
                    var arguments = node.arguments
                    if (["&&", "||", "??"].includes(ope)) {
                        path.replaceWith(types.logicalExpression(ope, arguments[0], arguments[1]))
                    } else {
                        path.replaceWith(types.binaryExpression(ope, arguments[0], arguments[1]))
                    }
                }
            }
        }
    })

    var fuc_temp = {}
    traverse(ast, {
        ObjectProperty(path) {
            var {node} = path
            if (types.isStringLiteral(node.key) && types.isFunctionExpression(node.value) && types.isVariableDeclarator(path.parentPath.parentPath.node) &&
                types.isBlockStatement(node.value.body) && node.value.body.body.length === 1 &&
                types.isReturnStatement(node.value.body.body[0]) && types.isCallExpression(node.value.body.body[0].argument) && node.value.params[0].name === node.value.body.body[0].argument.callee.name
            ) {
                var name = path.parentPath.parentPath.node.id.name
                var key = node.key.value
                if (!fuc_temp[name]) {
                    fuc_temp[name] = {}
                }
                fuc_temp[name][key] = "call"
            }
        }
    })
    traverse(ast, {
        CallExpression(path) {
            var {node} = path
            if (types.isIdentifier(node.callee.object)) {
                var name = node.callee.object.name
                var key = node.callee.property.name || node.callee.property.value
                if (fuc_temp[name] && fuc_temp[name][key]) {
                    var arguments = node.arguments
                    var body = arguments.slice(1)
                    path.replaceWith(types.callExpression(arguments[0], body))
                }
            }
        }
    })
    ast = parse.parse(generator(ast).code)
}

traverse(ast, {
    VariableDeclarator(path) {
        var {node, scope} = path
        if (types.isIdentifier(node.init) && types.isIdentifier(node.id)) {
            var orgname = node.init.name
            var name = node.id.name
            var binding = scope.getBinding(name)
            if (binding && binding.constant) {
                binding.referencePaths.forEach(refpath => {
                    if (types.isCallExpression(refpath.parentPath.node) || types.isLogicalExpression(refpath.parentPath.node) || types.isBinaryExpression(refpath.parentPath.node)) {
                        refpath.replaceWith(types.identifier(orgname))
                    }
                })
            }
        }
    }
})

ast = parse.parse(generator(ast).code)

traverse(ast, {
    VariableDeclarator(path) {
        const {node, scope} = path;

        if (types.isObjectExpression(node.init)) {
            const name = node.id.name;
            const binding = scope.getBinding(name);
            scope.crawl();
            if (binding && binding.constant && binding.referencePaths.length === 0) {
                path.remove();
            }
        }
    }
});

traverse(ast, {
    VariableDeclarator(path) {
        var {node, scope} = path
        if (types.isIdentifier(node.id) && types.isIdentifier(node.init)) {
            var name = node.id.name
            var binding = scope.getBinding(name)
            if (binding && binding.constant && binding.referencePaths.length === 0) {
                path.remove()
            }
        }
    }
})
ast = parse.parse(generator(ast).code)

traverse(ast, {
    BinaryExpression: {
        exit(path) {
            var {node} = path
            var left = node.left
            var right = node.right
            if (types.isNumericLiteral(left) && types.isNumericLiteral(right)) {
                var res = eval(path.toString())
                path.replaceWith(types.numericLiteral(res))
            } else if (types.isUnaryExpression(left) && types.isNumericLiteral(right) && types.isNumericLiteral(left.argument)) {
                var res = eval(path.toString())
                path.replaceWith(types.valueToNode(res))
            } else if (types.isUnaryExpression(right) && types.isNumericLiteral(left) && types.isNumericLiteral(right.argument)) {
                var res = eval(path.toString())
                path.replaceWith(types.valueToNode(res))
            } else if (types.isUnaryExpression(left) && types.isUnaryExpression(right) && types.isNumericLiteral(left.argument) && types.isNumericLiteral(right.argument)) {
                var res = eval(path.toString())
                path.replaceWith(types.valueToNode(res))
            }
        }
    }
})

// traverse(ast, {
//     SwitchStatement: {
//         exit(path) {
//             // 1. 寻找外层循环 (兼容 LabeledStatement 比如 l9: for(;;))
//             let loopPath = path.findParent(p => p.isForStatement() || p.isWhileStatement());
//             if (!loopPath) return;
//
//             if (loopPath.parentPath && loopPath.parentPath.isLabeledStatement()) {
//                 loopPath = loopPath.parentPath; // 把 l9: for(...) 整个拿掉
//             }
//
//             // 2. 特征匹配 switch(x[y++])
//             const discriminant = path.node.discriminant;
//             if (!types.isMemberExpression(discriminant)) return;
//             if (!types.isUpdateExpression(discriminant.property)) return;
//
//             const pcName = discriminant.property.argument.name;    // 'y' / 'u'
//             const arrayName = discriminant.object.name;            // 'x' / 'm'
//
//             const pcBinding = path.scope.getBinding(pcName);
//             if (!pcBinding) {
//                 console.log(`[警告] 找不到变量 ${pcName} 的声明!`);
//                 return;
//             }
//             const startPc = pcBinding.path.node.init.value;
//             console.log(`\n================================`);
//             console.log(`[开始还原] 检测到 VM 循环: switch(${arrayName}[${pcName}++])`);
//             console.log(`[初始 PC] ${pcName} = ${startPc}`);
//
//             // 3. 提取 Case
//             const caseMap = {};
//             path.node.cases.forEach(c => {
//                 if (c.test) {
//                     caseMap[c.test.value] = c.consequent.filter(stmt => !types.isBreakStatement(stmt));
//                 }
//             });
//
//             const visited = new Set();
//             let stepCount = 0;
//
//             // 获取下一个 PC 值的逻辑
//             function getPcChange(branchStmt, currentNextPc) {
//                 if (types.isBlockStatement(branchStmt)) branchStmt = branchStmt.body[0];
//                 if (!branchStmt) return currentNextPc;
//
//                 if (types.isExpressionStatement(branchStmt)) {
//                     const expr = branchStmt.expression;
//                     // ++y 或 y++
//                     if (types.isUpdateExpression(expr) && expr.argument.name === pcName) {
//                         return currentNextPc + 1;
//                     }
//                     // y += x[y]
//                     if (types.isAssignmentExpression(expr) && expr.operator === '+=' && expr.left.name === pcName) {
//                         let offset = _2mzbm[currentNextPc];
//                         if (offset === undefined) throw new Error(`指令数组越界: _2mzbm[${currentNextPc}]`);
//                         return currentNextPc + offset;
//                     }
//                 }
//                 return currentNextPc;
//             }
//
//             function buildFlow(currentPc) {
//                 stepCount++;
//                 if (stepCount > 5000) {
//                     throw new Error("检测到死循环，强制终止！可能是 _2mzbm 数组不正确。");
//                 }
//
//                 if (visited.has(currentPc)) {
//                     console.log(`  [路径] PC=${currentPc} (跳过回环)`);
//                     return [types.continueStatement()];
//                 }
//                 visited.add(currentPc);
//
//                 const opcode = _2mzbm[currentPc];
//                 console.log(`  [执行] PC=${currentPc} | Opcode=${opcode}`);
//
//                 const stmts = caseMap[opcode];
//                 if (!stmts) {
//                     console.log(`  [警告] 找不到 Opcode ${opcode} 的 case! 停止该分支。`);
//                     return [];
//                 }
//
//                 let resultStmts = [];
//                 let nextPc = currentPc + 1;
//                 let isJumped = false;
//
//                 for (let stmt of stmts) {
//                     // 无条件跳转 (y += x[y])
//                     if (types.isExpressionStatement(stmt) &&
//                         types.isAssignmentExpression(stmt.expression, { operator: '+=' }) &&
//                         types.isIdentifier(stmt.expression.left, { name: pcName })) {
//
//                         let offset = _2mzbm[nextPc];
//                         console.log(`    -> 无条件跳转偏移: ${offset}`);
//                         nextPc = nextPc + offset;
//                         isJumped = true;
//                         continue;
//                     }
//
//                     // 条件跳转 (if (k.pop()) y += x[y]; else ++y;)
//                     if (types.isIfStatement(stmt)) {
//                         let truePc = getPcChange(stmt.consequent, nextPc);
//                         let falsePc = getPcChange(stmt.alternate, nextPc);
//
//                         console.log(`    -> 条件分支: True -> PC ${truePc}, False -> PC ${falsePc}`);
//                         isJumped = true;
//
//                         resultStmts.push(types.ifStatement(
//                             stmt.test,
//                             types.blockStatement(buildFlow(truePc)),
//                             stmt.alternate ? types.blockStatement(buildFlow(falsePc)) : null
//                         ));
//                         break;
//                     }
//
//                     // return 语句
//                     if (types.isReturnStatement(stmt)) {
//                         console.log(`    -> Return 结束`);
//                         resultStmts.push(stmt);
//                         isJumped = true;
//                         break;
//                     }
//
//                     resultStmts.push(stmt);
//                 }
//
//                 if (!isJumped) {
//                     return resultStmts.concat(buildFlow(nextPc));
//                 }
//
//                 return resultStmts;
//             }
//
//             try {
//                 const reconstructedFlow = buildFlow(startPc);
//                 loopPath.replaceWithMultiple(reconstructedFlow);
//                 console.log(`[成功] 循环替换完毕！`);
//             } catch (e) {
//                 console.error(`[报错] 还原 PC=${startPc} 时发生错误: ${e.message}`);
//             }
//         }
//     }
// });

traverse(ast, {
    SwitchStatement: {
        exit(path) {
            // ====================================================
            // 找 VM LOOP
            // ====================================================
            let loopPath = path.findParent(p => p.isForStatement() || p.isWhileStatement())

            if (!loopPath) return

            if (loopPath.parentPath && loopPath.parentPath.isLabeledStatement()) {
                loopPath = loopPath.parentPath
            }

            // ====================================================
            // switch(x[y++])
            // ====================================================
            const discriminant = path.node.discriminant

            if (!types.isMemberExpression(discriminant)) return
            if (!types.isUpdateExpression(discriminant.property)) return

            const pcName = discriminant.property.argument.name
            const arrayName = discriminant.object.name
            const pcBinding = path.scope.getBinding(pcName)

            if (!pcBinding) {
                console.log(`[ERROR] no binding: ${pcName}`)
                return
            }

            const startPc = pcBinding.path.node.init.value

            console.log(`\n[VM] switch(${arrayName}[${pcName}++])`)
            console.log(`[PC] ${startPc}`)

            // ====================================================
            // 建 opcode map (过滤掉原生的 break)
            // ====================================================
            const caseMap = {}
            path.node.cases.forEach(c => {
                if (!c.test) return
                caseMap[c.test.value] = c.consequent.filter(stmt => !types.isBreakStatement(stmt))
            })

            // ====================================================
            // CFG CACHE
            // ====================================================
            const visited = new Set()
            const building = new Set()
            const blockCache = new Map()
            let stepCount = 0

            // ====================================================
            // jump 工具函数
            // ====================================================
            function calcJump(pc) {
                // 注意：这里依赖全局的 _2mzbm 数组，请确保在 Node 运行环境中有该变量
                const offset = _2mzbm[pc]
                if (offset === undefined) throw new Error(`invalid jump pc=${pc}`)
                return pc + offset
            }

            // ====================================================
            // 新增：精准分析分支语句 (剥离控制流，保留业务代码)
            // ====================================================
            function analyzeBranch(branchStmt, currentPc) {
                let isJump = false;
                let target = currentPc + 1; // 默认下一条
                let normalStmts = [];

                if (!branchStmt) return {isJump, target, normalStmts};

                // 统一转为数组遍历
                let stmts = types.isBlockStatement(branchStmt) ? branchStmt.body : [branchStmt];

                for (const stmt of stmts) {
                    if (types.isExpressionStatement(stmt)) {
                        const expr = stmt.expression;
                        // 匹配 ++y
                        if (types.isUpdateExpression(expr) && expr.argument.name === pcName) {
                            isJump = true;
                            target = currentPc + 1;
                            continue; // 剔除修改 PC 的语句，不放入 normalStmts
                        }
                        // 匹配 y += x[y]
                        if (types.isAssignmentExpression(expr) && expr.operator === "+=" && expr.left.name === pcName) {
                            isJump = true;
                            target = calcJump(currentPc);
                            continue; // 剔除修改 PC 的语句
                        }
                    }
                    // 其他全部视为正常的业务代码保留
                    normalStmts.push(stmt);
                }

                return {isJump, target, normalStmts};
            }

            // ====================================================
            // 构造 CFG
            // ====================================================
            function buildFlow(pc) {
                stepCount++
                if (stepCount > 20000) throw new Error("max recursion")

                if (blockCache.has(pc)) return blockCache.get(pc)

                if (building.has(pc)) {
                    console.log(`[LOOP] pc=${pc}`)
                    return [types.continueStatement()]
                }
                building.add(pc)

                if (visited.has(pc)) return [types.continueStatement()]
                visited.add(pc)

                const result = []
                let currentPc = pc

                // ====================================================
                // linear flow
                // ====================================================
                while (true) {
                    const opcode = _2mzbm[currentPc]
                    const stmts = caseMap[opcode]

                    if (!stmts) break;

                    let nextPc = currentPc + 1
                    let jumped = false
                    let handledRecursion = false // 标识是否已经在内部处理了递归

                    // 使用传统的 for 循环以方便做切片 (slice)
                    for (let i = 0; i < stmts.length; i++) {
                        const stmt = stmts[i];

                        // ============================================
                        // 1. 无条件跳转 (Unconditional Jump)
                        // ============================================
                        if (
                            types.isExpressionStatement(stmt) &&
                            types.isAssignmentExpression(stmt.expression, {operator: "+="}) &&
                            types.isIdentifier(stmt.expression.left, {name: pcName})
                        ) {
                            const target = calcJump(currentPc)
                            currentPc = target
                            jumped = true

                            // 【修复核心】：把跳转语句后面的所有普通语句提前捞出来！
                            if (i < stmts.length - 1) {
                                const remainingStmts = stmts.slice(i + 1);
                                result.push(...remainingStmts);
                            }
                            break;
                        }

                        // ============================================
                        // 2. IF 语句检测 (剥离业务 IF 和 控制流 IF)
                        // ============================================
                        if (types.isIfStatement(stmt)) {
                            // 分析两个分支
                            const {
                                isJump: tJump,
                                target: tPc,
                                normalStmts: tStmts
                            } = analyzeBranch(stmt.consequent, currentPc);
                            const {
                                isJump: fJump,
                                target: fPc,
                                normalStmts: fStmts
                            } = analyzeBranch(stmt.alternate, currentPc);

                            // 如果任意分支修改了 PC，说明这是控制流分支
                            if (tJump || fJump) {
                                // 提取后续正常语句（如果 IF 后面还有代码，必须追加进去执行）
                                const remainingStmts = i < stmts.length - 1 ? stmts.slice(i + 1) : [];

                                // 完美拼接：原分支业务代码 + if后的遗留代码 + 递归后续流程
                                const trueBlock = types.blockStatement([
                                    ...tStmts,
                                    ...remainingStmts,
                                    ...buildFlow(tPc)
                                ]);

                                let falseBlock = null;
                                // 只有存在 false 逻辑，或后续代码不为空时，才生成 false 块
                                if (stmt.alternate || fPc !== currentPc + 1 || remainingStmts.length > 0) {
                                    falseBlock = types.blockStatement([
                                        ...fStmts,
                                        ...remainingStmts,
                                        ...buildFlow(fPc)
                                    ]);
                                }

                                const ifNode = types.ifStatement(stmt.test, trueBlock, falseBlock);
                                result.push(ifNode);

                                jumped = true;
                                handledRecursion = true; // IF分支内部已经递归了 buildFlow，外层不要再重加
                                break;
                            } else {
                                // 【修复核心】：如果都不跳转，这只是普通的业务 if (a>1){...}
                                // 当作正常语句，放入结果集，且不跳出循环！
                                result.push(stmt);
                                continue;
                            }
                        }

                        // ============================================
                        // 3. Return 语句
                        // ============================================
                        if (types.isReturnStatement(stmt)) {
                            result.push(stmt)
                            jumped = true
                            handledRecursion = true // 返回了就不需要外层再补后续了

                            // 遇到 return，后面的绝对是废代码，直接结束
                            building.delete(pc)
                            blockCache.set(pc, result)
                            return result
                        }

                        // ============================================
                        // 4. Normal Stmt (普通业务语句)
                        // ============================================
                        result.push(stmt)
                    }

                    // ================================================
                    // 处理该 case 结束后的动作
                    // ================================================
                    if (jumped) {
                        // 如果在内部（比如无条件跳转）修改了 currentPc，需要把后续路程接上
                        if (!handledRecursion && currentPc !== pc) {
                            result.push(...buildFlow(currentPc))
                        }
                        break; // 结束当前线性流，退回上一层递归
                    }

                    // 如果当前 case 没有任何跳出语句（说明隐式穿透了），顺延到下一条 PC
                    currentPc = nextPc
                }

                building.delete(pc)
                blockCache.set(pc, result)
                return result
            }

            // ====================================================
            // build
            // ====================================================
            try {
                const reconstructed = buildFlow(startPc)
                loopPath.replaceWithMultiple(reconstructed)
                console.log("[SUCCESS] CFG restored")
            } catch (e) {
                console.log("[ERROR]", e)
            }
        }
    }
})

traverse(ast, {
    VariableDeclarator(path) {
        if (!path.node.init && !path.scope.getBinding(path.node.id.name).referenced) {
            path.remove();
        }
    },
    // 在该阶段结束时，统一刷新一次
    exit(path) {
        if (path.isProgram()) {
            path.scope.crawl();
        }
    }
});


let code = generator(ast, {
    compact: false, // 是否压缩
    comments: false, // 是否保留注释
    jsescOptions: {
        minimal: true // 是否使用最小化表示
    }
}).code
fs.writeFile("./decode.js", code, (err) => {
})

