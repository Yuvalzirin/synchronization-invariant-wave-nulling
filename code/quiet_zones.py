#!/usr/bin/env python3
"""Quiet zones under grouped phase errors. Reproduce the accompanying Hebrew note.

Run: python quiet_zones.py
Requires Python 3.10+, numpy and scipy. No network, sound card or inputs.
Optional: python quiet_zones.py --csv folder   (writes ring.csv, disk.csv, counts.csv)
Definitions: distances in wavelengths, k=2*pi. The waves have alternating
signs in angular order. A partition changes only which waves share a clock.
The exact comparison certificates below use Python integers, not SciPy.
The idealized 2-D model has no walls and no loudspeaker directivity.
"""
from collections import Counter
from fractions import Fraction
from itertools import combinations
from math import comb, factorial, pi
from pathlib import Path
import argparse
import numpy as np
from scipy.special import jv
from scipy.optimize import brentq

R = 1 / (2*pi)
REF = (0.9, 1.4)
SIGMAS = (0., .01, .1, .25, 1.)
NEAR = (12,-12,0,0,0,-12,12)
NEXT = (12,-12,0,-4,8,-8,4)
# kr upper limit, and endpoints of a certified bracket (8 decimal places).
WINDOWS = {'ring': ('1.4','1.18916825','1.18916826'),
           'disk': ('1.8','1.49472984','1.49472985')}

def paired(n, g=2):
    """Adjacent pairs repeated every 2g directions. Channel 0 is at angle 0."""
    assert n % (2*g) == 0
    return np.arange(n) % (2*g) // 2

def cases(n=12):
    j = np.arange(n)
    return {'sign': j%2, 'halves': (j>=n//2).astype(int), 'paired': paired(n)}

def partitions(points, width):
    """Unlabelled equal-sized blocks. Always place first remaining point first."""
    if len(points)==width:
        yield (points,)
        return
    for tail in combinations(points[1:],width-1):
        block = (points[0],)+tail
        rest = tuple(x for x in points if x not in block)
        for other in partitions(rest,width):
            yield (block,)+other

def all_assignments(n, g):
    assert n%g == 0
    blocks = np.array(list(partitions(tuple(range(n)),n//g)),dtype=np.int16)
    expected = factorial(n)//(factorial(n//g)**g * factorial(g))
    assert len(blocks)==expected
    labels = np.empty((len(blocks),n),dtype=np.int16)
    np.put_along_axis(labels,blocks.reshape(-1,n),np.repeat(np.arange(g),n//g)[None,:],1)
    return labels

def moments_order(labels,g):
    """Integer coefficient test, including the zero angular mode.
    The listed monic minimal polynomials are in ascending order. Reduce powers
    of the regular n-gon rotation in the basis 1,z,...,z**(degree-1).
    Negative moments are conjugate since weights within groups are real.
    """
    n = labels.shape[1]
    lower = {4:[1,0], 8:[1,0,0,0], 12:[1,0,-1,0],
             16:[1]+[0]*7, 20:[1,0,-1,0,1,0,-1,0]}[n]
    d = len(lower)
    rot = np.zeros((n+1,d),dtype=np.int32)
    rot[0,0]=1
    for j in range(1,n+1):
        rot[j,1:]=rot[j-1,:-1]
        rot[j]-=rot[j-1,-1]*np.array(lower)
    assert np.array_equal(rot[n],rot[0])
    j = np.arange(n)
    answer = np.full(len(labels),-1,dtype=int)
    for m in range(n//(2*g)+1):
        ix = np.flatnonzero(answer<0)
        if len(ix)==0:
            break
        M = rot[(m*j)%n]*((-1)**j)[:,None]
        nz = np.zeros(len(ix),dtype=bool)
        for u in range(g):
            nz |= np.any((labels[ix]==u).astype(np.int32)@M != 0,axis=1)
        answer[ix[nz]]=m
    assert np.all(answer>=0)
    return answer

def signatures(labels):
    """Signed counts for ordered, same-clock pairs at separations 0...n/2."""
    n = labels.shape[1]
    C = []
    for j in range(n//2+1):
        multiplicity = 1 if j in (0,n//2) else 2
        C.append(multiplicity*(-1)**j*(labels==np.roll(labels,j,axis=1)).sum(axis=1))
    return np.stack(C,axis=1)

def kernel(t,which):
    """J0(td) for a ring, 2J1(td)/(td) for a disk, d = chord distance."""
    z = np.asarray(t)[...,None]*(2*np.sin(pi*np.arange(7)/12))
    if which=='ring':
        return jv(0,z)
    assert which=='disk'
    return np.divide(2*jv(1,z),z,out=np.ones_like(z),where=z!=0)

def uniform_energy(c,t,which):
    """Uniform independent clock phases, no individual jitter, n=12."""
    return kernel(t,which)@np.asarray(c).T/144

# ----- Exact, exhaustive interval certificates for n=12 and three clocks. -----
# Each tuple (a,b) denotes the real algebraic number a + b*sqrt(3).
# Products, sums and comparisons are integer-only after common scaling.
def mul(z,w):
    a,b=z
    c,d=w
    return a*c+3*b*d,a*d+b*c

def positive(z):
    a,b=z
    if b==0:
        return a>0
    if a==0 or (a>0)==(b>0):
        return b>0
    if a>0:
        return a*a>3*b*b
    return 3*b*b>a*a

def basis_tables(which, tmax, derivative=False, degree=16):
    """Bernstein coefficients bounding each of the seven kernels from below
    (odd last series index) and above (even). y=(kr/2)^2, 0<=y<=Y<=1.
    In derivative mode transform sum a_m y^m into
    sum_{m>=2}(m-1)a_m y^(m-2). On a difference with zero constant term
    this is exactly the derivative of (sum a_m y^m)/y.
    """
    assert degree>=6 and degree%2==0
    Y = (Fraction(tmax)/2)**2
    assert 0<Y<=1
    u,v = Y.numerator,Y.denominator
    chords2 = ((0,0),(2,-1),(1,0),(2,0),(3,0),(2,1),(4,0))
    h = 2 if derivative else 0
    L = degree-h
    out=[]
    for r in chords2:
        power=(1,0)
        # Common positive denominator degree!^2 * (degree+1)! * v^L * L!.
        P=[]
        for m in range(degree+1):
            if m>=h:
                i=m-h
                factor = (factorial(degree)//factorial(m))**2
                factor *= factorial(degree+1)//(m+1 if which=='disk' else 1)
                factor *= (m-1 if derivative else 1)*u**i*v**(L-i)
                factor *= factorial(L)//comb(L,i)
                P.append((power[0]*factor,power[1]*factor))
            power=mul(power,(-r[0],-r[1]))
        # Elevate the odd truncation to the same degree by padding with zero.
        rows=[]
        for last in (L-1,L):
            rows.append([tuple(sum(comb(k,i)*P[i][a] for i in range(min(k,last)+1))
                               for a in range(2)) for k in range(L+1)])
        out.append(rows)
    return out

def lower(c,T):
    """Combine odd/even enclosures according to coefficient signs."""
    return [tuple(sum(d*T[j][int(d<0)][i][a] for j,d in enumerate(c))
                  for a in (0,1)) for i in range(len(T[0][0]))]

def diff(b,a):
    return tuple(int(v)-int(w) for v,w in zip(b,a))

def certify(rows,which):
    """Prove: NEAR wins up to the bracket, NEXT wins after it up to tmax.
    For omitted m>=16 terms the alternating series decrease on this domain,
    also after the derivative transform. Nonnegative Bernstein coefficients
    with a strictly positive last coefficient give a positive lower bound for
    every y>0. The argument is over the continuum, including tiny radii.
    """
    tmax,lo,hi = WINDOWS[which]
    assert Fraction(lo)<Fraction(hi)<Fraction(tmax)
    counts=Counter(tuple(map(int,r)) for r in rows)
    assert len(counts)==256 and counts[NEAR]==2 and counts[NEXT]==6
    T=basis_tables(which,tmax)
    for c in counts:
        if c in (NEAR,NEXT):
            continue
        b=lower(diff(c,NEAR),T)
        assert all(z==(0,0) or positive(z) for z in b) and positive(b[-1]),c
    # H = NEXT - NEAR. H(0)=0 and (H/y)' < 0 everywhere in this window.
    H=diff(NEXT,NEAR)
    neg=diff(NEAR,NEXT)
    assert sum(H)==0
    b=lower(neg,basis_tables(which,tmax,True))
    assert all(positive(z) for z in b)
    assert positive(lower(H,basis_tables(which,lo))[-1])
    assert positive(lower(neg,basis_tables(which,hi))[-1])
    root=brentq(lambda t:uniform_energy(H,t,which),float(lo),float(hi),xtol=1e-14)
    print(f'{which}: certified first switch in ({lo}, {hi}), valid to {tmax}; '
          f'kr ~ {root:.10f}, radius ~ {root/(2*pi):.9f} wavelengths.')
    return root

# ----- Two clocks, deterministic phase gap, independent channel residuals. -----
def coeff(labels,delta=10.):
    n=len(labels)
    return (-1.)**np.arange(n)*np.exp(1j*np.deg2rad(delta)*labels)/n

def region_energy(labels,delta=10.,geometry=(R,*REF),cut=80):
    """Means on a quiet disk and reference annulus, from angular harmonics.
    The power of all equal-azimuth Fourier aliases is summed, not truncated
    to the first n modes. The three sampled radii are in wavelengths.
    """
    a=coeff(labels,delta)
    n=len(a)
    m=np.arange(-cut,cut+1)
    spectrum=abs(np.fft.fft(a)[m%n])**2
    def disk(radius):
        t=2*pi*radius
        return spectrum@(jv(m,t)**2-jv(m-1,t)*jv(m+1,t))
    r,ri,ro=geometry
    return np.array([disk(r),(ro**2*disk(ro)-ri**2*disk(ri))/(ro**2-ri**2)])

def contrast(n,E,sigma):
    """10 log10 of a ratio of expected spatial means, not a mean of dB."""
    c=np.expm1(np.deg2rad(sigma)**2)/n
    return 10*np.log10((E[1]+c)/(E[0]+c))

def crossing(n,m):
    d,b=n*region_energy(paired(n))
    e,c=m*region_energy(paired(m))
    x=(c*d-b*e)/(b+e-c-d)
    return np.rad2deg(np.sqrt(np.log1p(x))) if x>0 else np.nan

def direct_gram(n,ri,ro):
    """Independent numerical integration of complex plane waves in real space.
    Nodes in squared radius give the uniform area measure. ri=ro gives a ring.
    """
    theta=2*pi*np.arange(n)/n
    phi=2*pi*np.arange(160)/160
    radial,wt=np.polynomial.legendre.leggauss(32)
    radial=np.sqrt((ro**2+ri**2+(ro**2-ri**2)*radial)/2)
    wave=np.exp(2j*pi*radial[:,None,None]*np.cos(phi[:,None]-theta)).reshape(-1,n)
    return wave.conj().T@(wave*np.repeat(wt/320,160)[:,None])

def direct_check():
    Z = np.array([direct_gram(12,0,R),direct_gram(12,*REF)])
    for labels in cases().values():
        a=coeff(labels)
        vals = (a.conj()@Z@a).real
        assert np.allclose(vals,region_energy(labels),rtol=1e-9,atol=1e-15)
    # Verify the group-averaged expression independently of the series proof.
    for labels,c in ((paired(12,3),NEAR),
                     (np.array([0,0,1,1,0,0,2,2,1,1,2,2]), NEXT)):
        a=(labels==np.arange(3)[:,None])*(-1)**np.arange(12)/12
        for t in (1.,1.4,1.8,5.):
            for which in WINDOWS:
                r=t*R
                Z0=direct_gram(12,0 if which=='disk' else r,r)
                val=np.sum((a@Z0)*a).real
                assert abs(val-uniform_energy(c,t,which))<3e-14
    # Independent channel phase trial, same realization used for both regions.
    rng=np.random.default_rng(20261222)
    a=coeff(paired(12))
    mc=a*np.exp(1j*np.deg2rad(rng.normal(size=(50000,12))))
    means=np.array([np.sum((mc.conj()@M)*mc,axis=1).real.mean() for M in Z])
    estimate=10*np.log10(means[1]/means[0])
    exact=contrast(12,region_energy(paired(12)),1.)
    print(f'50,000 trials at 1 degree: {estimate:.4f} dB; formula: {exact:.4f} dB.')
    assert abs(estimate-exact)<.1

def finite_kernel(t,D,nr=32,na=144):
    """Coplanar sampling of 3D monopoles spaced on a circle of radius D wavelengths.
    Average across one disk by quadrature. Exploit rotation to need only 7 pairs.
    Shape of output (len(t),7). na divisible by 12 preserves the source rotations.
    """
    assert na%12==0
    t=np.atleast_1d(t)
    assert max(t)<2*pi*D
    radial,w = np.polynomial.legendre.leggauss(nr)
    r=t[:,None,None]*np.sqrt((radial+1.)/2)[None,:,None]/(2*pi)
    cos=np.cos(2*pi*np.arange(na)/na)
    dist=np.sqrt(D*D+r*r-2*D*r*cos)
    a=(D/dist)*np.exp(2j*pi*(dist-D))
    corr=np.fft.ifft(abs(np.fft.fft(a,axis=2))**2,axis=2).real[:,:,::na//12][:,:,:7]/na
    return np.einsum('ijk,j->ik',corr,w/2.)

def finite_test(C):
    unique=np.unique(C,axis=0)
    other=[i for i,c in enumerate(unique) if tuple(c) not in (NEAR,NEXT)]
    H=np.array(NEXT)-NEAR
    for D in (.5,1.,3.,5.,10.):
        def gap(t,nr,na):
            return (finite_kernel(t,D,nr,na)[0]@H)/144.
        a=brentq(gap,.8,1.8,args=(32,144))
        b=brentq(gap,.8,1.8,args=(48,264))
        assert abs(a-b)<1e-10
        # A grid test only. No interval certificate is claimed at finite D.
        grid=np.arange(1,181)/100
        Y=finite_kernel(grid,D,24,96)
        V=Y@unique.T/144
        baseline=np.minimum(Y@NEAR,Y@NEXT)/144
        print(f'D={D:4.1f}: pair crossing at {b:.9f}, radius={b/(2*pi):.9f}, '
              f'other signatures better at {sum(V[:,other].min(axis=1)<baseline-1e-13)} of 180 radii.')


def main():
    if not __debug__:
        raise RuntimeError('Re-run without -O to enable the exact proof checks.')
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--csv',type=Path)
    folder=ap.parse_args().csv
    if folder:
        folder.mkdir(exist_ok=True,parents=True)
    for n,g in [(4,2),(8,2),(12,2),(16,2),(20,2),(12,4),(12,6),(12,3)]:
        M=all_assignments(n,g)
        s=moments_order(M,g)
        hist=dict(sorted(Counter(map(int,s)).items()))
        print(f'N={n:2}, clocks={g}: {len(M):5} partitions; orders -> counts {hist}')
        if n%(2*g)==0:
            assert max(s)==n//(2*g) and hist[max(s)]==factorial(g)
        if (n,g)==(12,2):
            print('Optimal half containing channel 0:',[np.flatnonzero(row==0).tolist()
                                                       for row in M[s==3]])
            assert hist=={0:262,1:198,3:2}
    C=signatures(M)
    assert hist=={0:4425,1:1344,2:6}
    for which in WINDOWS:
        root=certify(C,which)
        a,b=uniform_energy([NEAR,NEXT],.2*2*pi,which)
        print(f'At r=0.20 wavelengths, {which} means A={a:.10f}, B={b:.10f}. '
              f'Winner {"A" if a<b else "B"} is {100*(1-min(a,b)/max(a,b)):.4f}% below the other.')
        if folder:
            ticks=np.linspace(.02,float(WINDOWS[which][0]),400)
            co=np.unique(C,axis=0)
            V=uniform_energy(co,ticks,which)
            np.savetxt(folder/(which+'.csv'),np.c_[ticks,ticks/(2*pi),
                       uniform_energy(NEAR,ticks,which),uniform_energy(NEXT,ticks,which),
                       V.min(axis=1)],delimiter=',',comments='',
                       header='kr,r_over_lambda,near,next,minimum_over_all_5775')
    for t in [1.,1.25,1.5,5.]:
        vals=uniform_energy(C,t,'ring')
        print('Ring kr =',t,'minimizers:',sum(np.isclose(vals,min(vals),atol=1e-13,rtol=0)),
              'order:',s[vals.argmin()],'minimum:',round(min(vals),9))
    print('Fixed clock difference 10 deg. Channel RMS [deg]:',SIGMAS)
    for name,labels in cases().items():
        E=region_energy(labels)
        print(name, 'disk, annulus:', E, 'contrast [dB]:', contrast(12,E,SIGMAS).round(3))
    data=[]
    for n in range(4,33,4):
        E=region_energy(paired(n))
        assert np.allclose(E,region_energy(paired(n),cut=120),rtol=1e-10,atol=0.)
        row=[n,*E,*contrast(n,E,SIGMAS)]
        data.append(row)
        print(n,np.round(row[3:],3))
    if folder:
        np.savetxt(folder/'counts.csv',data,delimiter=',',comments='',
                   header='N,disk,annulus,'+','.join(f'dB_at_{sd}_deg' for sd in SIGMAS))
    print('12 vs 16, equal contrast at sigma =',round(crossing(12,16),8),'degrees')
    for ri,ro in [(.6,1.1),REF,(1.4,1.9)]:
        candidates={n:contrast(n,region_energy(paired(n),geometry=(R,ri,ro)),1.)
                    for n in range(4,33,4)}
        print(f'1 degree, annulus {ri}-{ro}: best tested N =',max(candidates,key=candidates.get))
    finite_test(C)
    direct_check()
    print('All exact and numerical checks passed.')

if __name__=='__main__':
    main()
