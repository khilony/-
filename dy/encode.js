function d() {
  for (;;) {
    var t = o[a++];
    if (t < 38)
      if (t < 19)
        if (t < 9)
          if (t < 4)
            if (t < 2)
              if (0 === t) {
                var r = o[a++];
                p -= r;
                var e = v.slice(p + 1, p + r + 1),
                  n = v[p--],
                  d = v[p--];
                if ("function" != typeof n)
                  return (
                    (f = 3),
                    void (l = new TypeError(typeof n + " is not a function"))
                  );
                var y = V.get(n);
                if (y) (h.push([o, i, u, s, c, a, f, l]), g(y[0], d, e, y[1]));
                else {
                  var m = n.apply(d, e);
                  v[++p] = m;
                }
              } else {
                var w = v[p--];
                v[p] = v[p] <= w;
              }
            else if (2 === t) ((w = v[p--]), (v[p] = v[p] > w));
            else {
              var x = o[a++],
                S = v[p--],
                P = [];
              for (var j in S) P.push(j);
              s[x] = [P, S];
            }
          else if (t < 6)
            if (4 === t) {
              x = o[a++];
              var O = v[p--],
                R = v[p--];
              ((P = s[x]), (j = void 0));
              do {
                j = P[0].shift();
              } while (void 0 !== j && !(j in P[1]));
              void 0 !== j ? ((R[O] = j), (v[++p] = !0)) : (v[++p] = !1);
            } else {
              x = o[a++];
              var A = Z[x],
                E = b(A, i);
              ((v[++p] = E), (v[++p] = A));
            }
          else if (t < 7) ((w = v[p--]), (v[p] = v[p] !== w));
          else if (7 === t) v[++p] = {};
          else {
            var k = v[p--];
            v[p] = v[p][k];
          }
        else if (t < 14)
          t < 11
            ? 9 === t
              ? (v[++p] = !0)
              : (v[p] = void 0)
            : t < 12
              ? ((E = v[p--]), (v[p] %= E))
              : 12 === t
                ? ((w = v[p--]), (v[p] = v[p] & w))
                : ((S = v[p--]), (v[p] = v[p] instanceof S));
        else if (t < 16)
          if (14 === t) {
            E = v[p--];
            var T = v[p--];
            (S = v[p--])[T] = E;
          } else {
            ((x = o[a++]), (E = v[p--]));
            var C = Z[x];
            if (i && !(C in globalThis))
              return (
                (f = 3),
                void (l = new ReferenceError(C + " is not defined"))
              );
            globalThis[C] = E;
          }
        else if (t < 17) {
          var L = v[p--];
          (S = v[p--])[L] = v[p];
        } else if (17 === t) {
          var U = o[a++];
          v[p] ? --p : (a += U);
        } else ((E = v[p]), (v[++p] = E));
      else if (t < 28)
        if (t < 23) {
          if (t < 21)
            19 === t
              ? ((w = v[p--]), (v[p] = v[p] >>> w))
              : ((x = o[a++]), (E = v[p--]), ((S = v[p--])[Z[x]] = E));
          else if (21 === t) ((E = v[p--]), (v[p] -= E));
          else if (0 !== f) return;
        } else if (t < 25)
          23 === t
            ? ((U = o[a++]), (E = v[p--]), v[p] === E && (--p, (a += U)))
            : (v[p] = typeof v[p]);
        else if (t < 26) {
          var I = v[p--];
          ((E = delete (S = v[p--])[I]), (v[++p] = E));
        } else 26 === t ? --p : (v[++p] = !1);
      else
        t < 33
          ? t < 30
            ? 28 === t
              ? (v[++p] = NaN)
              : (v[p] = !v[p])
            : t < 31
              ? ((x = o[a++]), (v[p] = v[p][Z[x]]))
              : 31 === t
                ? ((U = o[a++]), v[p] ? (a += U) : --p)
                : ((w = v[p--]), (v[p] = v[p] < w))
          : t < 35
            ? (v[++p] = 33 === t ? void 0 : c)
            : t < 36
              ? ((w = v[p--]), (v[p] = v[p] >> w))
              : (v[p] = 36 === t ? +v[p] : ~v[p]);
    else if (t < 57)
      if (t < 47)
        if (t < 42)
          if (t < 40)
            if (38 === t) v[++p] = o[a++];
            else {
              var F = o[a++];
              v[(p = p - F + 1)] = v.slice(p, p + F);
            }
          else if (40 === t) {
            var M = v[p--];
            ((E = ++(S = v[p--])[M]), (v[++p] = E));
          } else ((U = o[a++]), v[p--] || (a += U));
        else if (t < 44)
          42 === t ? ((E = v[p--]), (v[p] /= E)) : (v[p] = -v[p]);
        else if (t < 45) {
          var B = v[p--];
          ((E = --(S = v[p--])[B]), (v[++p] = E));
        } else
          45 === t
            ? ((E = v[p--]), (v[p] *= E))
            : ((x = o[a++]), (v[++p] = +Z[x]));
      else if (t < 52)
        if (t < 49)
          if (47 === t) {
            x = o[a++];
            var Q = v[p--];
            Object.defineProperty(v[p], Z[x], {
              get: Q,
              enumerable: !0,
              configurable: !0,
            });
          } else {
            x = o[a++];
            var H = v[p--];
            Object.defineProperty(v[p], Z[x], {
              set: H,
              enumerable: !0,
              configurable: !0,
            });
          }
        else {
          if (t < 50) return ((f = 3), void (l = v[p--]));
          if (50 === t) {
            var q = v[p--];
            ((E = (S = v[p--])[q]++), (v[++p] = E));
          } else ((w = v[p--]), (v[p] = v[p] | w));
        }
      else if (t < 54) {
        if (52 === t) return ((U = o[a++]), (f = 1), void (l = a + U));
        ((U = o[a++]), (a += U));
      } else if (t < 55) {
        var N = o[a++];
        for (x = o[a++], U = s; N > 0; ) ((U = U[0]), --N);
        U[x] = v[p--];
      } else
        55 === t
          ? ((S = v[p--]), (v[p] = v[p] in S))
          : ((w = v[p--]), (v[p] = v[p] << w));
    else if (t < 67)
      if (t < 62)
        if (t < 59)
          57 === t
            ? ((w = v[p--]), (v[p] = v[p] === w))
            : ((w = v[p--]), (v[p] = v[p] == w));
        else if (t < 60) {
          r = o[a++];
          for (var G = [void 0]; r > 0; ) G[r--] = v[p--];
          var z = v[p--];
          ((m = new (Function.bind.apply(z, G))()), (v[++p] = m));
        } else if (60 === t) {
          x = o[a++];
          var Y = Z[x];
          if (!(Y in globalThis))
            return (
              (f = 3),
              void (l = new ReferenceError(Y + " is not defined"))
            );
          ((E = globalThis[Y]), (v[++p] = E));
        } else {
          for (N = o[a++], x = o[a++], U = s; N > 0; ) ((U = U[0]), --N);
          ((v[++p] = U), (v[++p] = x));
        }
      else if (t < 64)
        62 === t
          ? ((w = v[p--]), (v[p] = v[p] != w))
          : ((E = D(o[a++], s)), (v[++p] = E));
      else if (t < 65) ((w = v[p--]), (v[p] = v[p] >= w));
      else if (65 === t) v[++p] = 1 / 0;
      else {
        var J = v[p--];
        ((E = (S = v[p--])[J]--), (v[++p] = E));
      }
    else if (t < 72)
      if (t < 69)
        67 === t
          ? ((x = o[a++]),
            (E = v[p--]),
            Object.defineProperty(v[p], Z[x], {
              value: E,
              writable: !0,
              configurable: !0,
              enumerable: !0,
            }))
          : ((E = v[p--]), (v[p] += E));
      else if (t < 70) {
        x = o[a++];
        var X = Z[x];
        ((E = typeof globalThis[X]), (v[++p] = E));
      } else
        70 === t
          ? ((w = v[p--]), (v[p] = v[p] ^ w))
          : ((U = o[a++]), v[p--] && (a += U));
    else if (t < 74)
      if (72 === t) {
        x = o[a++];
        var W = Z[x];
        W in globalThis || (globalThis[W] = void 0);
      } else ((x = o[a++]), (v[++p] = Z[x]));
    else if (t < 75) {
      for (N = o[a++], x = o[a++], U = s; N > 0; ) ((U = U[0]), --N);
      ((E = U[x]), (v[++p] = E));
    } else {
      if (75 !== t) return ((f = 2), void (l = v[p--]));
      v[++p] = null;
    }
  }
}
