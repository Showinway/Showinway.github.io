
const send=data=>parent.postMessage(data,location.origin)
const sections=['optical-science','moments','brain-storm','contact']
const enter=index=>send({section:sections[index-1]})
addEventListener('webglcontextlost',()=>send({phase:'fallback'}),true)
