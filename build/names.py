"""Public picture names: which house design, never which plot."""
T={1:'C',2:'B',3:'A',4:'C',5:'A',6:'B',7:'A',8:'B',9:'A',10:'B',11:'A',12:'C',15:'A'}
SHOWN={15:13}                                                                   # number in the source files -> number the visitor sees. Everything on the site uses the second one
W={'A':'timber-stone','B':'country','C':'glass-gable'};HIDE={'estate-masterplan'}
def web(n):
    if not n.startswith('plot-'): return n
    k=int(n[5:7]);t=T[k];return f'{W[t]}-{[q for q in sorted(T) if T[q]==t].index(k)+1}-{n[8:]}'
