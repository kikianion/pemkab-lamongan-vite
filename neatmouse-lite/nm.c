// neatmouse-lite: numpad mouse. Scroll Lock toggles.
// Build: gcc -Os -s -mwindows nm.c -o nm.exe
#include <windows.h>
#define WM_TRAY (WM_USER+1)
static HHOOK hk;
static HWND hw;
static BOOL on;
static BYTE dn[256];
static DWORD t0;
static NOTIFYICONDATAA nid;

static void mouse(DWORD f, LONG dx, LONG dy, DWORD data) {
  INPUT i = {0};
  i.type = INPUT_MOUSE;
  i.mi.dwFlags = f;
  i.mi.dx = dx;
  i.mi.dy = dy;
  i.mi.mouseData = data;
  SendInput(1, &i, sizeof i);
}

static void tick(void) {
  int dx = 0, dy = 0, s;
  if (dn[VK_NUMPAD7] || dn[VK_NUMPAD4] || dn[VK_NUMPAD1]) dx--;
  if (dn[VK_NUMPAD9] || dn[VK_NUMPAD6] || dn[VK_NUMPAD3]) dx++;
  if (dn[VK_NUMPAD7] || dn[VK_NUMPAD8] || dn[VK_NUMPAD9]) dy--;
  if (dn[VK_NUMPAD1] || dn[VK_NUMPAD2] || dn[VK_NUMPAD3]) dy++;
  if (dn[VK_DIVIDE]) mouse(MOUSEEVENTF_WHEEL, 0, 0, 30);
  if (dn[VK_MULTIPLY]) mouse(MOUSEEVENTF_WHEEL, 0, 0, (DWORD)-30);
  if (!dx && !dy) { t0 = 0; return; }
  if (!t0) t0 = GetTickCount();
  s = 2 + (int)(GetTickCount() - t0) / 40;
  if (s > 30) s = 30;
  if (dn[VK_ADD]) s *= 3;
  if (dn[VK_SUBTRACT]) s = 1;
  mouse(MOUSEEVENTF_MOVE, dx * s, dy * s, 0);
}

static BOOL mine(DWORD vk) {
  return (vk >= VK_NUMPAD0 && vk <= VK_NUMPAD9) || vk == VK_DECIMAL ||
         vk == VK_ADD || vk == VK_SUBTRACT || vk == VK_MULTIPLY || vk == VK_DIVIDE;
}

static void settip(void) {
  lstrcpyA(nid.szTip, on ? "NeatMouse-lite: ON" : "NeatMouse-lite: OFF");
  nid.uFlags = NIF_TIP;
  Shell_NotifyIconA(NIM_MODIFY, &nid);
}

static LRESULT CALLBACK kb(int c, WPARAM w, LPARAM l) {
  KBDLLHOOKSTRUCT *k = (KBDLLHOOKSTRUCT *)l;
  BOOL down = (w == WM_KEYDOWN || w == WM_SYSKEYDOWN);
  BOOL up = (w == WM_KEYUP || w == WM_SYSKEYUP);
  if (c < 0 || (k->flags & LLKHF_INJECTED)) return CallNextHookEx(hk, c, w, l);
  if (k->vkCode == VK_SCROLL && down) { on = !on; memset(dn, 0, sizeof dn); settip(); return CallNextHookEx(hk, c, w, l); }
  if (!on || !mine(k->vkCode)) return CallNextHookEx(hk, c, w, l);
  if (down) {
    if (!dn[k->vkCode]) {
      if (k->vkCode == VK_NUMPAD5) mouse(MOUSEEVENTF_LEFTDOWN, 0, 0, 0);
      else if (k->vkCode == VK_NUMPAD0) mouse(MOUSEEVENTF_RIGHTDOWN, 0, 0, 0);
      else if (k->vkCode == VK_DECIMAL) mouse(MOUSEEVENTF_MIDDLEDOWN, 0, 0, 0);
    }
    dn[k->vkCode] = 1;
  } else if (up) {
    dn[k->vkCode] = 0;
    if (k->vkCode == VK_NUMPAD5) mouse(MOUSEEVENTF_LEFTUP, 0, 0, 0);
    else if (k->vkCode == VK_NUMPAD0) mouse(MOUSEEVENTF_RIGHTUP, 0, 0, 0);
    else if (k->vkCode == VK_DECIMAL) mouse(MOUSEEVENTF_MIDDLEUP, 0, 0, 0);
  }
  return 1;
}

static LRESULT CALLBACK wp(HWND h, UINT m, WPARAM w, LPARAM l) {
  if (m == WM_TIMER) { if (on) tick(); return 0; }
  if (m == WM_TRAY && (l == WM_RBUTTONUP || l == WM_LBUTTONDBLCLK)) { DestroyWindow(h); return 0; }
  if (m == WM_DESTROY) { Shell_NotifyIconA(NIM_DELETE, &nid); PostQuitMessage(0); return 0; }
  return DefWindowProcA(h, m, w, l);
}

int WINAPI WinMain(HINSTANCE hi, HINSTANCE hp, LPSTR cl, int sw) {
  WNDCLASSA wc = {0};
  MSG msg;
  wc.lpfnWndProc = wp;
  wc.hInstance = hi;
  wc.lpszClassName = "nmlite";
  RegisterClassA(&wc);
  hw = CreateWindowA("nmlite", "", 0, 0, 0, 0, 0, HWND_MESSAGE, 0, hi, 0);
  nid.cbSize = sizeof nid;
  nid.hWnd = hw;
  nid.uID = 1;
  nid.uFlags = NIF_MESSAGE | NIF_ICON | NIF_TIP;
  nid.uCallbackMessage = WM_TRAY;
  nid.hIcon = LoadIcon(0, IDI_APPLICATION);
  lstrcpyA(nid.szTip, "NeatMouse-lite: OFF");
  Shell_NotifyIconA(NIM_ADD, &nid);
  hk = SetWindowsHookExA(WH_KEYBOARD_LL, kb, hi, 0);
  SetTimer(hw, 1, 10, 0);
  while (GetMessageA(&msg, 0, 0, 0) > 0) { TranslateMessage(&msg); DispatchMessageA(&msg); }
  UnhookWindowsHookEx(hk);
  return 0;
}
