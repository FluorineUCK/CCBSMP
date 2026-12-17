// Same deterministic policy in Rhino NPCs and offline self-play. A counterfactual
// starts from an observation, never a copy of the live hidden state or replay frames.
;(function(E){
  var catalog=E.catalog,base='buddycards:buddycard_base',pool=[base+'3',base+'8','create1',base+'5','create16',base+'24']
  function shallow(o){var v={};Object.keys(o).forEach(function(k){v[k]=o[k]});return v}
  function observation(s,p,seen,played){
    var uid=-1 // negative IDs mark hypothetical cards, not physical draw order
    function dummy(id){var d=catalog[id];return {id:id,uid:uid--,power:d.power,base:d.power,cost:d.cost,status:'',mature:false,animal:!!d.animal}}
    // Own submitted list is known, current order is not. Remove visible own
    // copies and announced top cards; ignore the opponent's submitted list.
    var pl=s.players[p],bag=(pl.startingList||[]).slice()
    function subtract(id){var i=bag.indexOf(id);if(i>=0)bag.splice(i,1)}
    pl.hand.forEach(function(c){subtract(c.id)})
    s.board.slice(p*3,p*3+3).forEach(function(c){if(c)subtract(c.id)})
    ;(seen||[]).forEach(subtract)
    var r=11491+s.turn*197
    function hidden(n,offset,top,own){
      var a=[];for(var i=0;i<n;i++){
        r=(1664525*r+1013904223)>>>0
        var id=top&&top[i]
        if(!id)id=own&&bag.length?bag.splice(r%bag.length,1)[0]:pool[(s.turn+i+offset)%pool.length]
        a.push(dummy(id))
      }return a
    }
    var players=s.players.map(function(pl,q){
      var hand=q===p?pl.hand.map(shallow):hidden(pl.hand.length,2)
      if(played&&q!==p)hand[played.hand]=dummy(played.id)
      return {hp:pl.hp,energy:pl.energy,hand:hand,deck:hidden(pl.deck.length,3*q,q===p?seen:null,q===p),
        privateLog:[],driveUsed:pl.driveUsed,stoksUsed:pl.stoksUsed,reorderUsed:pl.reorderUsed,feastUsed:pl.feastUsed,stewUsed:pl.stewUsed}
    })
    return {active:s.active,turn:s.turn,rng:(17623+s.turn*877)>>>0,board:s.board.map(function(c){return c&&shallow(c)}),
      players:players,winner:s.winner,log:[],events:[],logSeq:0,pending:null,replay:false,
      nativeEvents:shallow(s.nativeEvents||{}),nextCopy:s.nextCopy}
  }
  // Estimate the imminent simultaneous exchange and the next unblocked reply.
  // Death/growth are not guaranteed future face damage: price them separately.
  function value(s,p){
    if(s.winner!==null)return s.winner===-1?0:s.winner===p?10000:-10000
    var active=s.active,pts=[0,0],direct=[0,0],threat=[0,0]
    for(var j=0;j<3;j++){
      var a=s.board[active*3+j],b=s.board[(1-active)*3+j]
      var ap=a?Math.max(a.power,0):0,bp=b?Math.max(b.power,0):0
      var hit=a&&a.status!=='sleep'?ap:0,counter=b&&b.status!=='sleep'?bp:0
      if(!b)direct[active]+=hit
      for(var q=0;q<2;q++){
        var own=q===active,c=own?a:b,enemy=own?b:a
        if(!c||c.power<=0)continue
        var left=Math.max(0,c.power-(own?counter:hit)),d=catalog[c.id]
        pts[q]+=.20*c.power
        if(left){
          pts[q]+=1.0+1.30*left
          if(d.maturePower&&!c.mature)pts[q]+=.95*Math.max(0,d.maturePower-c.base)
          if(c.id===base+'1'||c.id===base+'13')pts[q]+=.9
          if(j===1)pts[q]+=.06
          if(!own&&(!a||ap<=counter)&&(!enemy?c.status!=='sleep':true))threat[q]+=left
        }else if(c.id===base+'3'||c.id===base+'24')pts[q]+=1.7
      }
    }
    var h=[s.players[0].hp-direct[1],s.players[1].hp-direct[0]]
    // This is a forecast, not a terminal state: death abilities can still intervene.
    for(var k=0;k<2;k++){
      var pl=s.players[k];pts[k]+=h[k]*1.15+Math.min(0,h[k]-6)*.55
      if(h[k]<=0)pts[k]-=800
      if(h[k]<=threat[1-k]&&h[k]>0)pts[k]-=45
      pts[k]+=.38*pl.hand.length+.16*Math.min(8,pl.energy)+.50*threat[k]
      if(k===p){
        pl.hand.forEach(function(c){
          pts[k]+=.15*Math.min(5,c.power)
          // Banking is valuable when it actually enables a card next own turn.
          if(c.cost>5 && pl.energy+Math.min(5,s.turn+2)>=c.cost)pts[k]+=.7
        })
      }
    }
    return pts[p]-pts[1-p]
  }
  function fallback(opts){for(var i=0;i<opts.length;i++)if(opts[i].value===-1)return -1;return opts[0].value}
  // Each option is controlled by its actual owner (even during the other turn).
  function settle(s,p,budget,depth){
    if(!s.pending)return s
    var t=s.pending,opts=t.options,best=null,hi=-Infinity,sign=t.side===p?1:-1
    if(depth>=5||budget.n<opts.length){
      return settle(E.choose(s,t.side,fallback(opts)),p,budget,depth+1)
    }
    budget.n-=opts.length
    for(var i=0;i<opts.length;i++){
      var branch=settle(E.choose(s,t.side,opts[i].value),p,{n:Math.floor(budget.n/opts.length)},depth+1)
      var v=sign*value(branch,p)
      if(v>hi||(v===hi&&opts[i].value===-1)){best=branch;hi=v}
    }
    return best
  }
  function pendingChoice(s,search){
    var t=s.pending,p=t.side,tx=s._tx,a=tx.action,baseState=tx.base,played=null
    // If someone else's deployment opened our dialog, that physical card is
    // public. Do not read any other hand slot, even for opponent-owned choices.
    if(p!==baseState.active&&(a.type==='play'||a.type==='replace')){
      var event=s.events.slice(-(s.logSeq-baseState.logSeq)).filter(function(v){return v.type==='play'})[0]
      if(!event)return fallback(t.options)
      played={id:event.card,hand:a.hand}
    }
    var m=observation(baseState,p,t.seen,played)
    // Hidden shuffle/death chains can yield a different question in the model.
    // Never recover by opening the real deck or using real RNG.
    var legal=E.legal(m).filter(function(b){return same(a,b)})
    if(!legal.length)return fallback(t.options)
    var z=E.act(m,legal[0])
    for(var i=0;i<tx.answers.length;i++){
      if(!z.pending)return fallback(t.options)
      var v=z.pending.side===p?tx.answers[i]:fallback(z.pending.options)
      if(!z.pending.options.some(function(o){return o.value===v}))return fallback(t.options)
      z=E.choose(z,z.pending.side,v)
    }
    if(!z.pending||p!==z.pending.side||z.pending.prompt!==t.prompt)return fallback(t.options)
    if(search&&!(t.seen&&t.seen.length===1&&a.type==='end')){
      var plan=search(z,p)
      if(t.options.some(function(o){return o.value===plan.choice}))return plan.choice
    }
    var best=fallback(t.options),hi=-Infinity
    t.options.forEach(function(o){if(!z.pending.options.some(function(k){return k.value===o.value}))return
      var branch=settle(E.choose(z,p,o.value),p,{n:20},0),v=value(branch,p)
      // Scry: the single announced top card is ours to inspect, not the next one.
      if(t.seen&&t.seen.length===1&&z.pending.seen&&a.type==='end'&&o.value===1){
        var d=catalog[t.seen[0]];v+=d.cost>Math.min(10,s.players[p].energy+Math.min(5,s.turn+1)) ? .5 : -.25
      }
      if(v>hi||(v===hi&&o.value===-1)){hi=v;best=o.value}
    })
    return best
  }
  function same(a,b){return a.type===b.type&&a.hand===b.hand&&a.slot===b.slot&&a.input===b.input}
  function candidates(s,p,second){
    var arr=[{a:{type:'end'},v:value(s,p),s:s}],moves=E.legal(s)
    moves.forEach(function(a){
      if(a.type==='end')return
      var ix=a.hand!=null?a.hand:a.input,h=ix!=null&&ix>=0?s.players[p].hand[ix]:null
      if(h&&h.uid<0)return // don't plan a continuation using an unknown draw
      var z=settle(E.act(s,a),p,{n:second?8:18},0)
      arr.push({a:a,s:z,v:value(z,p)})
    })
    arr.sort(function(a,b){return b.v-a.v})
    return arr
  }
  function decide(s){
    if(s.pending)return {choice:pendingChoice(s)}
    var legal=E.legal(s);if(legal.length<=1)return legal[0]
    var p=s.active,root=candidates(observation(s,p),p,false),best=root[0],hi=best.v,families={},beam=[],extras=[]
    for(var i=0;i<root.length;i++){
      var k=root[i];if(k.a.type==='end'||k.s.winner!==null)continue
      var family=k.a.type+':'+(k.a.hand!=null?k.a.hand:k.a.slot)
      if(!families[family]){families[family]=true;beam.push(k)}else extras.push(k)
    }
    // Equivalent lanes of the strongest card must not evict the entire setup line.
    beam=beam.concat(extras).slice(0,3)
    for(var j=0;j<beam.length;j++){
      var k=beam[j],next=candidates(k.s,p,true)[0].v,v=k.v+.90*(next-k.v)
      if(v>hi+.00001){best=k;hi=v}
    }
    return best.a
  }
  // A plan ends at a committed combat (or an earlier win), not at a large
  // board just before retaliation. Simulations never use the live transaction.
  function plan(root,p){
    var start=root.turn,remaining=112
    function rank(z){
      if(z.winner!==null)return value(z,p)
      // The opposing draw and start-of-turn abilities have resolved. Reprice
      // pressure, lethal exposure, next-turn resources and surviving engines.
      var v=value(z,p),pl=z.players[p],energy=Math.min(10,pl.energy+Math.min(5,z.turn+1))
      for(var i=p*3;i<p*3+3;i++){
        var c=z.board[i];if(!c)continue
        if(c.id==='create5'||c.id==='create22'||c.id==='create34'){
          if(pl.hand.some(function(h){return h.uid>=0&&h.cost===1}))v+=.35
        }
        if(c.cost<=3&&pl.hand.some(function(h){return h.id==='buddycards:buddycard_bpc5'&&h.uid>=0&&energy>=h.cost}))v+=.45
      }
      // Distinguish a forced public loss from a risky open lane. Near lethal,
      // resolve the opponent's pass (including death triggers), then stress
      // test an affordable body in an open lane. No real opponent cards here.
      if(pl.hp<=9&&z.active!==p){
        var foe=z.players[1-p],open=-1
        for(var j=0;j<3;j++)if(!z.board[3*p+j]&&!z.board[3*(1-p)+j]){open=j;break}
        var pass=E.act(z,{type:'end'})
        if(!pass.pending&&pass.winner===1-p)return v-250
        if(open>=0&&foe.hand.length){
          var h=-1
          for(var a=0;a<foe.hand.length;a++){
            var card=foe.hand[a]
            if(card.cost<=foe.energy&&(h<0||card.power>foe.hand[h].power))h=a
          }
          if(h>=0){
            var reply=E.act(z,{type:'play',slot:open+3*(1-p),hand:h})
            if(!reply.pending&&reply.winner===null){reply=E.act(reply,{type:'end'})}
            if(!reply.pending&&reply.winner===1-p)v-=5
          }
        }
      }
      return v
    }
    function solve(s,depth,quota){
      var pick=null,hi=-Infinity,low=remaining-quota
      if(s.pending){
        var t=s.pending,sign=t.side===p?1:-1
        if(quota<t.options.length)return {v:value(s,p),choice:fallback(t.options)}
        for(var i=0;i<t.options.length;i++){
          var o=t.options[i],left=t.options.length-i,share=Math.floor((remaining-low)/left)
          remaining--
          var child=E.choose(s,t.side,o.value)
          var v=solve(child,depth,share-1).v
          if(v*sign>hi||(v*sign===hi&&o.value===-1)){hi=v*sign;pick=o.value}
        }
        return {choice:pick,v:hi*sign}
      }
      if(s.winner!==null||s.turn!==start||s.active!==p)return {v:s.winner===p?10001:rank(s)}
      if(quota<1)return {v:value(s,p)}
      remaining--
      var end=E.act(s,{type:'end'})
      hi=end.pending?solve(end,0,Math.min(12,remaining-low)).v:rank(end)
      pick={type:'end'}
      if(hi>=10000||!depth||remaining<=low)return {v:hi,a:pick}
      var moves=E.legal(s),opts=[]
      for(var j=0;j<moves.length;j++){
        var a=moves[j],h=s.players[p].hand[a.hand!=null?a.hand:a.input]
        if(a.type==='end'||h&&h.uid<0)continue
        // A synthetic draw is not a known card. Replan on actual draws.
        opts.push(a)
      }
      // Split effort across all viable lanes, not just the highest printed power.
      // Re-evaluate the chosen line after each real action or revealed choice.
      for(var k=0;k<opts.length&&remaining-low>=2;k++){
        var m=opts[k],n=Math.max(2,Math.floor((remaining-low)/(opts.length-k)))
        remaining--
        var z=E.act(s,m)
        var score=solve(z,depth-1,n-1).v
        if(score>hi+.00001){hi=score;pick=m}
        if(hi>=10000)break
      }
      return {a:pick,v:hi}
    }
    return solve(root,3,remaining)
  }
  function tactical(s){
    if(s.pending)return {choice:pendingChoice(s,plan)}
    var moves=E.legal(s)
    if(moves.length<=1)return moves[0]
    return plan(observation(s,s.active),s.active).a
  }
  function step(s,choose){if(s.winner!==null)return s;var a=choose(s);return s.pending?E.choose(s,s.pending.side,a.choice):E.act(s,a)}
  // 1: printed stats and obvious trades. 2: resolve one action and its choices.
  // 3 (also the ungraded simulation default): search through combat.
  function immediate(s){
    if(s.pending)return {choice:pendingChoice(s)}
    var moves=E.legal(s)
    if(moves.length<=1)return moves[0]
    return candidates(observation(s,s.active),s.active,false)[0].a
  }
  function policy(level){return level===1?E.greedy:level===2?immediate:tactical}
  E.legacyAi=E.ai
  E.decision=function(s,level){return policy(level)(s)}
  E.twoPlyAi=function(s){return step(s,decide)}
  E.ai=function(s,level){return step(s,policy(level))}
})(BB2);
