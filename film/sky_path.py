"""A visible disk follows the directional key. Kept out of the diffuse sampler
so the ray-traced world neither duplicates sunlight nor introduces fireflies.
Everything is serialized as built-in nodes and ordinary keyframes.
"""
def visible_sky(school,t,sky,rotate,sky_tint,bg):
    def node(what,x,y,label=''):
        n=t.nodes.new('ShaderNode'+what)
        n.location=(x,y)
        if label:n.name=n.label=label
        return n
    def bind(socket,v):
        if hasattr(v,'node'):t.links.new(v,socket)
        else:socket.default_value=v
    def op(mode,a,b,x,y,clamp=False):
        n=node('Math',x,y)
        n.operation=mode
        n.use_clamp=clamp
        bind(n.inputs[0],a)
        bind(n.inputs[1],b)
        return n.outputs[0]
    def add(a,color,f,x,y):
        n=node('MixRGB',x,y)
        n.blend_type='ADD'
        bind(n.inputs[0],f)
        bind(n.inputs[1],a)
        bind(n.inputs[2],color)
        return n.outputs[0]
    incoming=sky.outputs['Generated']
    source=node('VectorMath',-1350,-350,'太阳方向')
    source.operation='NORMALIZE'
    school.animate(source.inputs[0],'default_value',lambda d:(d['sun'][0],-d['sun'][2],d['sun'][1]))
    cosine=node('VectorMath',-1120,-340,'天空夹角')
    cosine.operation='DOT_PRODUCT'
    bind(cosine.inputs[0],incoming)
    bind(cosine.inputs[1],source.outputs[0])
    prev=sky_tint.outputs[0]
    for index,(sign,tint) in enumerate(((1,(1.,.794,.474,1)),(-1,(.604,.789,1.,1)))):
        y=-297-index*482
        dot=op('MULTIPLY',cosine.outputs['Value'],sign,-906,y,True)
        spot=op('SUBTRACT',dot,.999944 if index==0 else .999929,-703,y)
        disk=op('MULTIPLY',spot,34000.,-510,y,True)
        edge=op('POWER',dot,164 if index==0 else 108,-501,y-188)
        light=op('ADD',op('MULTIPLY',disk,27.0 if index else 16.5,-298,y),edge,-94,y)
        glow=node('Math',116,y)
        glow.operation='MULTIPLY'
        bind(glow.inputs[0],light)
        school.animate(glow.inputs[1],'default_value',
                       lambda d:d['dark'] if index else (1.-d['dark'])*(1.+d['dusk']*.73))
        prev=add(prev,tint,glow.outputs[0],345+index*208,y)
    # The procedural stars rotate slowly with the sky. Their brightness drops
    # below the display threshold as the sky lightens.
    stars=node('TexVoronoi',-903,-1224,'星点')
    stars.voronoi_dimensions='3D'
    stars.inputs['Scale'].default_value=91.5
    bind(stars.inputs['Vector'],rotate.outputs[0])
    core=op('SUBTRACT',.045,stars.outputs['Distance'],-629,-1224)
    points=op('MULTIPLY',core,28.,-402,-1224,True)
    gain=node('Math',-154,-1224)
    gain.operation='MULTIPLY'
    bind(gain.inputs[0],points)
    school.animate(gain.inputs[1],'default_value',lambda d:d['dark']**3*3.65)
    prev=add(prev,(.702,.817,1.,1.),gain.outputs[0],765,-925)
    radiance=node('Background',986,-618,'可见天空')
    bind(radiance.inputs[0],prev)
    school.tint(radiance.inputs[1],'default_value',(1.19,.483,.078))
    paths=node('LightPath',719,310)
    out=node('MixShader',1246,27)
    bind(out.inputs[0],paths.outputs['Is Camera Ray'])
    bind(out.inputs[1],bg.outputs[0])
    bind(out.inputs[2],radiance.outputs[0])
    output=t.nodes.get('World Output')
    output.location=(1482,36)
    t.links.new(out.outputs[0],output.inputs[0])
