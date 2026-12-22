// Ray-traces a 57-facet round brilliant (refraction, internal reflection, dispersion).
// usage: diamond SIZE T0 T1 FPS  -> raw RGBA frames on stdout. yaw()/elev() mirror index.html.
// build: g++ -O3 -march=native -ffast-math -fopenmp diamond.cpp -o diamond
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <vector>
#include <algorithm>
using namespace std;
struct V { float x, y, z; };
static V operator+(V a, V b) { return {a.x + b.x, a.y + b.y, a.z + b.z}; }
static V operator*(V a, float s) { return {a.x * s, a.y * s, a.z * s}; }
static float dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static V norm(V a) { return a * (1 / sqrtf(dot(a, a))); }

static float NX[128], NY[128], NZ[128], D[128];
static int NP = 0;
static void plane(float az, float ang, float r, float z, int up) {  // through (r,z) at azimuth az
  float s = sinf(ang), c = cosf(ang) * up;
  NX[NP] = s * cosf(az); NY[NP] = s * sinf(az); NZ[NP] = c; D[NP] = s * r + c * z; NP++;
}
static void build() {
  const float d = M_PI / 180, g = 0.018f, tb = 0.57f;
  float zt = g + (1 - tb) * tanf(34.5f * d);
  plane(0, 0, 0, zt, 1);
  for (int i = 0; i < 8; i++) {
    float a = i * 45 * d, h = a + 22.5f * d;
    plane(a, 34.5f * d, 1, g, 1);
    plane(h, 21.5f * d, tb * cosf(22.5f * d), zt, 1);
    plane(a, 40.75f * d, 1, -g, -1);
  }
  for (int i = 0; i < 16; i++) {
    float a = (11.25f + 22.5f * i) * d;
    plane(a, 41.0f * d, 0.995f, g, 1);
    plane(a, 42.1f * d, 0.995f, -g, -1);
  }
  for (int i = 0; i < 48; i++) plane(i * 7.5f * d, 90 * d, 1, 0, 1);
}
static float yaw(float t) { return 0.42f * (t - 8) - 2.6f * expf(-(t - 5.0f) / 0.9f); }
static float ease(float x) { x = min(1.f, max(0.f, x)); return x * x * (3 - 2 * x); }
static float elev(float t) {
  if (t < 12) return 0.40f + (float(M_PI / 2) - 0.40f) * ease((t - 9.85f) / 0.8f);
  return 0.46f;
}
static float lobe(V d, V l, float in, float out) {
  float c = dot(d, l); return ease((c - out) / (in - out));
}
static void env(V d, float* c) {  // studio: dark warm room, softboxes, one mint kicker
  static const V key = norm({-0.55f, -0.45f, 0.8f}), rim = norm({0.8f, 0.35f, 0.55f}),
    mint = norm({0.75f, -0.75f, 0.35f}), top = norm({0.1f, 0.25f, 1.f}), low = norm({-0.9f, 0.3f, 0.15f}),
    fr = norm({0.15f, -1.f, 0.25f});
  float a = 3.4f * lobe(d, key, 0.93f, 0.88f), b = 2.6f * lobe(d, rim, 0.95f, 0.90f),
    m = 1.5f * lobe(d, mint, 0.94f, 0.84f), u = 1.5f * lobe(d, top, 0.975f, 0.94f),
    w = 1.4f * lobe(d, low, 0.93f, 0.85f), f = 1.0f * lobe(d, fr, 0.96f, 0.86f);
  float base = 0.045f + 0.32f * max(0.f, d.z) + 0.10f * sinf(9 * d.x + 4 * d.y) * max(0.f, d.z);
  c[0] = base * 1.02f + a + b + 0.36f * m + u + 1.0f * w + f;
  c[1] = base * 0.98f + a * 0.985f + b * 0.96f + 1.0f * m + u + 0.86f * w + f;
  c[2] = base * 0.96f + a * 0.95f + b * 0.88f + 1.0f * m + u + 0.68f * w + f;
}
static float exitHit(V o, V d, int& k) {
  float T[128];
  for (int i = 0; i < NP; i++) {
    float dn = NX[i] * d.x + NY[i] * d.y + NZ[i] * d.z, on = NX[i] * o.x + NY[i] * o.y + NZ[i] * o.z;
    T[i] = dn > 1e-6f ? (D[i] - on) / dn : 1e9f;
  }
  float t = 1e9f; k = -1;
  for (int i = 0; i < NP; i++) if (T[i] < t) { t = T[i]; k = i; }
  return max(t, 0.f);
}
static float fresnel(float ci, float ct, float n1, float n2) {
  float a = (n1 * ci - n2 * ct) / (n1 * ci + n2 * ct), b = (n1 * ct - n2 * ci) / (n1 * ct + n2 * ci);
  return 0.5f * (a * a + b * b);
}
int main(int c, char** v) {
  int S = atoi(v[1]); float t0 = atof(v[2]), t1 = atof(v[3]), fps = atof(v[4]);
  build();
  const float R = 1.12f, cz = -0.24f;           // half-extent of the frame, model centre
  const int AA = 3; const float ior[6] = {2.402f, 2.410f, 2.420f, 2.430f, 2.445f, 2.460f};
  vector<unsigned char> out(S * S * 4);
  int n = lroundf((t1 - t0) * fps);
  for (int f = 0; f < n; f++) {
    float t = t0 + f / fps, y = yaw(t), e = elev(t), cy = cosf(y), sy = sinf(y);
    auto toM = [&](V p) { return V{cy * p.x + sy * p.y, -sy * p.x + cy * p.y, p.z}; };
    auto toW = [&](V p) { return V{cy * p.x - sy * p.y, sy * p.x + cy * p.y, p.z}; };
    V cam = {0, -cosf(e), sinf(e)}, up = {0, sinf(e), cosf(e)}, dW = cam * -1, d = toM(dW);
#pragma omp parallel for schedule(dynamic, 8)
    for (int py = 0; py < S; py++) for (int px = 0; px < S; px++) {
      float acc[3] = {0, 0, 0}; int cov = 0;
      for (int s = 0; s < AA * AA; s++) {
        float x = ((px + (s % AA + .5f) / AA) / S * 2 - 1) * R, yy = (1 - (py + (s / AA + .5f) / AA) / S * 2) * R;
        V o = V{x, 0, cz} + up * yy + cam * 5; o = toM(o);
        float tn = -1e9f, tf = 1e9f; int kn = 0;
        for (int i = 0; i < NP; i++) {
          float dn = NX[i] * d.x + NY[i] * d.y + NZ[i] * d.z, q = D[i] - (NX[i] * o.x + NY[i] * o.y + NZ[i] * o.z);
          if (fabsf(dn) < 1e-7f) { if (q < 0) tf = -1e9f; continue; }
          float h = q / dn; if (dn < 0) { if (h > tn) { tn = h; kn = i; } } else tf = min(tf, h);
        }
        if (tn >= tf) continue;
        cov++;
        V N = {NX[kn], NY[kn], NZ[kn]}, P = o + d * tn; float ci = -dot(N, d), E[3];
        env(toW(d + N * (2 * ci)), E);
        for (int w = 0; w < 6; w++) {
          float eta = 1 / ior[w], ct = sqrtf(1 - eta * eta * (1 - ci * ci)), F = fresnel(ci, ct, 1, ior[w]);
          int ch = w / 2; float L = F * E[ch] * 0.8f, T = 1 - F;
          V p = P, r = norm(d * eta + N * (eta * ci - ct));
          for (int b = 0; b < 9 && T > 0.02f; b++) {
            int k; float h = exitHit(p, r, k); if (k < 0) break;
            p = p + r * h; V M = {NX[k], NY[k], NZ[k]}; float cc = dot(M, r), s2 = ior[w] * ior[w] * (1 - cc * cc);
            if (s2 < 1) {
              float cx = sqrtf(1 - s2), G = fresnel(cc, cx, ior[w], 1), Q[3];
              env(toW(norm(r * ior[w] + M * (cx - ior[w] * cc))), Q);
              L += T * (1 - G) * Q[ch]; T *= G;
            }
            r = norm(r + M * (-2 * cc)); p = p + M * -1e-5f;
          }
          acc[ch] += 0.5f * L;
        }
      }
      unsigned char* q = &out[(py * S + px) * 4];
      for (int i = 0; i < 3; i++) {
        float a = cov ? acc[i] / cov : 0; a *= 1.05f; a = a * (1 + a / 6) / (1 + a * 0.62f);
        q[i] = (unsigned char)(255 * powf(min(1.f, max(0.f, a)), 1 / 2.2f) + .5f);
      }
      q[3] = (unsigned char)(255 * cov / (AA * AA));
    }
    fwrite(out.data(), 1, out.size(), stdout);
  }
}
