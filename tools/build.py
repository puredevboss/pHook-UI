"""Joins pHook.lua and menu.lua into main.lua. Run it after you changed one of them:  python tools/build.py"""
import os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
parts = [open(f, encoding='utf-8').read().rstrip('\n') for f in ('pHook.lua', 'menu.lua')]
open('main.lua', 'w', encoding='utf-8', newline='\n').write('\n\n'.join(parts) + '\n')
print('main.lua written')
