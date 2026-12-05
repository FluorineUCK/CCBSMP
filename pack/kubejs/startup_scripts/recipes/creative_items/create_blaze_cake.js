StartupEvents.postInit(function () {
  var Spouting = Java.loadClass(
    'com.simibubi.create.api.behaviour.spouting.BlockSpoutingBehaviour'
  );
  var BurnerEntity = Java.loadClass(
    'com.simibubi.create.content.processing.burner.BlazeBurnerBlockEntity'
  );
  var Registries = Java.loadClass(
    'net.minecraft.core.registries.BuiltInRegistries'
  );
  var ResourceLocation = Java.loadClass(
    'net.minecraft.resources.ResourceLocation'
  );
  var ItemEntity = Java.loadClass(
    'net.minecraft.world.entity.item.ItemEntity'
  );
  var ItemStack = Java.loadClass(
    'net.minecraft.world.item.ItemStack'
  );

  var config = {
    fluid: 'createcraftedbeginning:brimstone',
    amount: 1000,
    successChance: 0.1,
    output: 'create:creative_blaze_cake'
  };

  var burnerId = ResourceLocation.parse('create:blaze_burner');
  var fluidId = ResourceLocation.parse(config.fluid);
  var outputId = ResourceLocation.parse(config.output);
  var burner = Registries.BLOCK.get(burnerId);
  var brimstone = Registries.FLUID.get(fluidId);
  var cake = Registries.ITEM.get(outputId);
  var behavior = Java.cast(Spouting, function (
    level, pos, spout, availableFluid, simulate
  ) {
    if (level.isClientSide()) return 0;
    if (availableFluid.getAmount() < config.amount ||
        !availableFluid.getFluid().isSame(brimstone)) {
      return 0;
    }
    if (level.getBlockState(pos).getBlock() !== burner) return 0;
    var entity = level.getBlockEntity(pos);
    if (!(entity instanceof BurnerEntity)) return 0;
    if (entity['isCreative()']()) return 0;
    if (String(entity.getHeatLevelFromBlock().name()) === 'NONE') {
      return 0;
    }
    if (simulate) return config.amount;
    if (!level.removeBlock(pos, false)) return 0;
    if (level.getRandom().nextDouble() < config.successChance) {
      var drop = new ItemEntity(
        level,
        pos.getX() + 0.5,
        pos.getY() + 0.5,
        pos.getZ() + 0.5,
        new ItemStack(cake, 1)
      );
      level.addFreshEntity(drop);
    }

    return config.amount;
  });

  Spouting.BY_BLOCK.register(burner, behavior);
});