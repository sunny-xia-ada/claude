import sys; sys.path.insert(0,'/home/claude/tut/misaki_src')
import logging, importlib, jieba; jieba.setLogLevel(logging.ERROR)
from misaki import zh
G=zh.ZHG2P(version='1.1',en_callable=lambda x:'')
